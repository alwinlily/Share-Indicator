-- Row Level Security (RLS) Policies for Stock Market Tables
-- Ensures users can only access their own data

-- Enable RLS on all tables
alter table public.watchlists enable row level security;
alter table public.watchlist_items enable row level security;
alter table public.alerts enable row level security;
alter table public.alert_events enable row level security;
alter table public.channels enable row level security;
alter table public.integrations enable row level security;
alter table public.webhook_logs enable row level security;

-- ========== WATCHLISTS RLS ==========
-- Users can only access their own watchlists
create policy "Users can view own watchlists" on public.watchlists
  for select using (auth.jwt() ->> 'sub' = user_id);

create policy "Users can insert own watchlists" on public.watchlists
  for insert with check (auth.jwt() ->> 'sub' = user_id);

create policy "Users can update own watchlists" on public.watchlists
  for update using (auth.jwt() ->> 'sub' = user_id);

create policy "Users can delete own watchlists" on public.watchlists
  for delete using (auth.jwt() ->> 'sub' = user_id);

-- ========== WATCHLIST_ITEMS RLS ==========
-- Users can access watchlist items through their watchlists
create policy "Users can view watchlist items via watchlists" on public.watchlist_items
  for select using (
    exists (
      select 1 from public.watchlists w
      where w.id = watchlist_items.watchlist_id
      and w.user_id = auth.jwt() ->> 'sub'
    )
  );

create policy "Users can insert watchlist items via watchlists" on public.watchlist_items
  for insert with check (
    exists (
      select 1 from public.watchlists w
      where w.id = watchlist_items.watchlist_id
      and w.user_id = auth.jwt() ->> 'sub'
    )
  );

create policy "Users can update watchlist items via watchlists" on public.watchlist_items
  for update using (
    exists (
      select 1 from public.watchlists w
      where w.id = watchlist_items.watchlist_id
      and w.user_id = auth.jwt() ->> 'sub'
    )
  );

create policy "Users can delete watchlist items via watchlists" on public.watchlist_items
  for delete using (
    exists (
      select 1 from public.watchlists w
      where w.id = watchlist_items.watchlist_id
      and w.user_id = auth.jwt() ->> 'sub'
    )
  );

-- ========== ALERTS RLS ==========
-- Users can only access their own alerts
create policy "Users can view own alerts" on public.alerts
  for select using (auth.jwt() ->> 'sub' = user_id);

create policy "Users can insert own alerts" on public.alerts
  for insert with check (auth.jwt() ->> 'sub' = user_id);

create policy "Users can update own alerts" on public.alerts
  for update using (auth.jwt() ->> 'sub' = user_id);

create policy "Users can delete own alerts" on public.alerts
  for delete using (auth.jwt() ->> 'sub' = user_id);

-- ========== ALERT_EVENTS RLS ==========
-- Users can view alert events through their alerts
create policy "Users can view alert events via alerts" on public.alert_events
  for select using (
    exists (
      select 1 from public.alerts a
      where a.id = alert_events.alert_id
      and a.user_id = auth.jwt() ->> 'sub'
    )
  );

-- Service role can insert alert events (for edge functions)
create policy "Service role can insert alert events" on public.alert_events
  for insert with check (true);

-- Service role can update alert events (for edge functions)
create policy "Service role can update alert events" on public.alert_events
  for update using (true);

-- ========== CHANNELS RLS ==========
-- Users can only access their own channels
create policy "Users can view own channels" on public.channels
  for select using (auth.jwt() ->> 'sub' = user_id);

create policy "Users can insert own channels" on public.channels
  for insert with check (auth.jwt() ->> 'sub' = user_id);

create policy "Users can update own channels" on public.channels
  for update using (auth.jwt() ->> 'sub' = user_id);

create policy "Users can delete own channels" on public.channels
  for delete using (auth.jwt() ->> 'sub' = user_id);

-- ========== INTEGRATIONS RLS ==========
-- Users can only access their own integrations
create policy "Users can view own integrations" on public.integrations
  for select using (auth.jwt() ->> 'sub' = user_id);

create policy "Users can insert own integrations" on public.integrations
  for insert with check (auth.jwt() ->> 'sub' = user_id);

create policy "Users can update own integrations" on public.integrations
  for update using (auth.jwt() ->> 'sub' = user_id);

create policy "Users can delete own integrations" on public.integrations
  for delete using (auth.jwt() ->> 'sub' = user_id);

-- ========== WEBHOOK_LOGS RLS ==========
-- Users can view webhook logs through their channels
create policy "Users can view webhook logs via channels" on public.webhook_logs
  for select using (
    exists (
      select 1 from public.channels c
      where c.id = webhook_logs.channel_id
      and c.user_id = auth.jwt() ->> 'sub'
    )
  );

-- Service role can insert webhook logs (for edge functions)
create policy "Service role can insert webhook logs" on public.webhook_logs
  for insert with check (true);

-- ========== SYMBOLS & PRICE_SNAPSHOTS ==========
-- Public read access for symbols and price data
create policy "Public can view symbols" on public.symbols
  for select using (true);

create policy "Public can view latest prices" on public.latest_prices
  for select using (true);

create policy "Public can view price snapshots" on public.price_snapshots
  for select using (true);

-- Service role can insert/update price data
create policy "Service role can insert price snapshots" on public.price_snapshots
  for insert with check (true);

create policy "Service role can update price snapshots" on public.price_snapshots
  for update using (true);

-- Service role can manage symbols
create policy "Service role can manage symbols" on public.symbols
  for all using (true);

-- ========== CREATE HELPER FUNCTIONS ==========
-- Function to check if user owns a watchlist
create or replace function public.user_owns_watchlist(watchlist_id uuid, user_id text)
returns boolean language plpgsql security definer as $$
begin
  return exists (
    select 1 from public.watchlists w
    where w.id = user_owns_watchlist.watchlist_id
    and w.user_id = user_owns_watchlist.user_id
  );
end;
$$;

-- Function to check if user owns an alert
create or replace function public.user_owns_alert(alert_id uuid, user_id text)
returns boolean language plpgsql security definer as $$
begin
  return exists (
    select 1 from public.alerts a
    where a.id = user_owns_alert.alert_id
    and a.user_id = user_owns_alert.user_id
  );
end;
$$;

-- Function to check if user owns a channel
create or replace function public.user_owns_channel(channel_id uuid, user_id text)
returns boolean language plpgsql security definer as $$
begin
  return exists (
    select 1 from public.channels c
    where c.id = user_owns_channel.channel_id
    and c.user_id = user_owns_channel.user_id
  );
end;
$$;