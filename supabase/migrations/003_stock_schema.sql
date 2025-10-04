-- Techsped Stock Market Watchlist & Alert System Database Schema
-- Migration for stock price tracking, watchlists, and automated alerts

-- Make sure we have the required extensions
create extension if not exists "pgcrypto";
create extension if not exists "uuid-ossp";

-- ========== SYMBOLS ==========
-- Stock symbols/tickers with metadata
create table if not exists public.symbols (
  id bigserial primary key,
  ticker text not null,
  exchange text not null,
  name text,
  sector text,
  currency text default 'USD',
  is_active boolean default true,
  created_at timestamptz default now(),
  updated_at timestamptz default now(),

  unique(ticker, exchange)
);

-- Index for faster symbol lookups
create index if not exists symbols_ticker_exchange_idx on public.symbols(ticker, exchange);
create index if not exists_symbols_active_idx on public.symbols(is_active);

-- ========== WATCHLISTS ==========
-- User watchlists for organizing symbols
create table if not exists public.watchlists (
  id uuid primary key default gen_random_uuid(),
  user_id text not null references public.profiles(user_id) on delete cascade,
  name text not null,
  description text,
  created_at timestamptz default now(),
  updated_at timestamptz default now()
);

create index if not exists watchlists_user_idx on public.watchlists(user_id);

-- ========== WATCHLIST_ITEMS ==========
-- Symbols added to watchlists
create table if not exists public.watchlist_items (
  id bigserial primary key,
  watchlist_id uuid not null references public.watchlists(id) on delete cascade,
  symbol_id bigint not null references public.symbols(id) on delete cascade,
  note text,
  position integer default 0,
  added_at timestamptz default now(),

  unique(watchlist_id, symbol_id)
);

create index if not exists watchlist_items_watchlist_idx on public.watchlist_items(watchlist_id);
create index if not exists watchlist_items_symbol_idx on public.watchlist_items(symbol_id);

-- ========== PRICE_SNAPSHOTS ==========
-- Historical price data for all symbols
create table if not exists public.price_snapshots (
  id bigserial primary key,
  symbol_id bigint not null references public.symbols(id) on delete cascade,
  ts timestamptz not null,
  price numeric(18,6) not null,
  open_price numeric(18,6),
  high_price numeric(18,6),
  low_price numeric(18,6),
  volume numeric(18,2),
  source text default 'auto',
  created_at timestamptz default now(),

  unique(symbol_id, ts)
);

-- Critical index for price queries
create index if not exists price_snapshots_symbol_time_idx on public.price_snapshots(symbol_id, ts desc);
create index if not exists price_snapshots_time_idx on public.price_snapshots(ts desc);

-- View for latest prices per symbol
create or replace view public.latest_prices as
select distinct on (symbol_id)
  symbol_id,
  ts,
  price,
  open_price,
  high_price,
  low_price,
  volume,
  source,
  created_at
from public.price_snapshots
order by symbol_id, ts desc;

-- ========== ALERTS ==========
-- User-defined price alerts with rules
create table if not exists public.alerts (
  id uuid primary key default gen_random_uuid(),
  user_id text not null references public.profiles(user_id) on delete cascade,
  symbol_id bigint not null references public.symbols(id) on delete cascade,
  name text not null,
  active boolean default true,
  rule jsonb not null,
  channels jsonb default '{}',
  last_fired_at timestamptz,
  throttle_seconds integer default 300,
  created_at timestamptz default now(),
  updated_at timestamptz default now()
);

create index if not exists alerts_user_idx on public.alerts(user_id);
create index if not exists alerts_symbol_idx on public.alerts(symbol_id);
create index if not exists alerts_active_idx on public.alerts(active);

-- ========== ALERT_EVENTS ==========
-- Log of fired alerts
create table if not exists public.alert_events (
  id bigserial primary key,
  alert_id uuid not null references public.alerts(id) on delete cascade,
  fired_at timestamptz default now(),
  payload jsonb not null,
  status text not null default 'pending',
  error text,
  created_at timestamptz default now()
);

create index if not exists alert_events_alert_idx on public.alert_events(alert_id);
create index if not exists alert_events_status_idx on public.alert_events(status);
create index if not exists alert_events_time_idx on public.alert_events(fired_at desc);

-- ========== CHANNELS ==========
-- User notification channels (WhatsApp, Telegram)
create table if not exists public.channels (
  id uuid primary key default gen_random_uuid(),
  user_id text not null references public.profiles(user_id) on delete cascade,
  type text not null check (type in ('whatsapp', 'telegram')),
  config jsonb not null,
  verified boolean default false,
  created_at timestamptz default now(),
  updated_at timestamptz default now()
);

create index if not exists channels_user_idx on public.channels(user_id);
create index if not exists channels_type_idx on public.channels(type);

-- ========== INTEGRATIONS ==========
-- Third-party service integrations
create table if not exists public.integrations (
  id uuid primary key default gen_random_uuid(),
  user_id text not null references public.profiles(user_id) on delete cascade,
  provider text not null,
  config jsonb not null,
  created_at timestamptz default now(),
  updated_at timestamptz default now()
);

create index if not exists integrations_user_idx on public.integrations(user_id);
create index if not exists integrations_provider_idx on public.integrations(provider);

-- ========== WEBHOOK_LOGS ==========
-- Logs for webhook deliveries
create table if not exists public.webhook_logs (
  id bigserial primary key,
  channel_id uuid references public.channels(id) on delete set null,
  requested_at timestamptz default now(),
  request jsonb,
  response jsonb,
  status_code integer,
  error_text text
);

create index if not exists webhook_logs_channel_idx on public.webhook_logs(channel_id);
create index if not exists webhook_logs_time_idx on public.webhook_logs(requested_at desc);

-- ========== UPDATED_AT TRIGGER ==========
create or replace function public.touch_updated_at()
returns trigger language plpgsql as $$
begin
  new.updated_at = now();
  return new;
end $$;

-- Add updated_at triggers to relevant tables
drop trigger if exists trg_symbols_touch on public.symbols;
create trigger trg_symbols_touch
before update on public.symbols
for each row execute function public.touch_updated_at();

drop trigger if exists trg_watchlists_touch on public.watchlists;
create trigger trg_watchlists_touch
before update on public.watchlists
for each row execute function public.touch_updated_at();

drop trigger if exists trg_alerts_touch on public.alerts;
create trigger trg_alerts_touch
before update on public.alerts
for each row execute function public.touch_updated_at();

drop trigger if exists trg_channels_touch on public.channels;
create trigger trg_channels_touch
before update on public.channels
for each row execute function public.touch_updated_at();

drop trigger if exists trg_integrations_touch on public.integrations;
create trigger trg_integrations_touch
before update on public.integrations
for each row execute function public.touch_updated_at();

-- ========== SEED POPULAR SYMBOLS ==========
-- Add some popular Indonesian (IDX) and US stocks
insert into public.symbols (ticker, exchange, name, sector, currency) values
-- Indonesian Stocks (IDX)
('BBCA', 'IDX', 'Bank Central Asia', 'Banking', 'IDR'),
('BMRI', 'IDX', 'Bank Mandiri', 'Banking', 'IDR'),
('BBRI', 'IDX', 'Bank Rakyat Indonesia', 'Banking', 'IDR'),
('TLKM', 'IDX', 'Telkom Indonesia', 'Telecommunications', 'IDR'),
('UNVR', 'IDX', 'Unilever Indonesia', 'Consumer Goods', 'IDR'),
('ASII', 'IDX', 'Astra International', 'Conglomerate', 'IDR'),
('ANTM', 'IDX', 'Aneka Tambang', 'Mining', 'IDR'),
('INCO', 'IDX', 'Vale Indonesia', 'Mining', 'IDR'),
('GGRM', 'IDX', 'Gudang Garam', 'Consumer Goods', 'IDR'),
('HMSP', 'IDX', 'H.M. Sampoerna', 'Consumer Goods', 'IDR'),
-- US Stocks
('AAPL', 'NASDAQ', 'Apple Inc.', 'Technology', 'USD'),
('MSFT', 'NASDAQ', 'Microsoft Corporation', 'Technology', 'USD'),
('GOOGL', 'NASDAQ', 'Alphabet Inc.', 'Technology', 'USD'),
('AMZN', 'NASDAQ', 'Amazon.com Inc.', 'Consumer Cyclical', 'USD'),
('TSLA', 'NASDAQ', 'Tesla Inc.', 'Automotive', 'USD'),
('META', 'NASDAQ', 'Meta Platforms Inc.', 'Technology', 'USD'),
('NVDA', 'NASDAQ', 'NVIDIA Corporation', 'Technology', 'USD'),
('JPM', 'NYSE', 'JPMorgan Chase & Co.', 'Financial Services', 'USD'),
('V', 'NYSE', 'Visa Inc.', 'Financial Services', 'USD'),
('WMT', 'NYSE', 'Walmart Inc.', 'Consumer Defensive', 'USD')
on conflict (ticker, exchange) do nothing;