1) Core Features
Watchlists & Dashboard


Create multiple watchlists; add/remove tickers (IDX & US supported, provider-agnostic).


Ticker cards: last price, daily % change, day range, 52-week range, 7/30-day sparkline.


Filter/sort by gainers/losers, sector, % change, volume.


Automated Alerts


Conditions: price cross above/below level, % change over a window, ATR/volatility threshold (optional), break of daily/weekly/52-week high/low.


Channels: WhatsApp (WAHA) and Telegram.


Controls: snooze/throttle (e.g., max 1 alert/5 minutes per rule).


AI Assist (AI SDK)


Natural-language to rule: e.g., “Notify me if BBCA breaks 10,000 or drops 3% in one day.”


(Optional) Summarize news sentiment per ticker on the dashboard, if a news feed is attached.


Data & Refresh


Periodic price pulls (e.g., every 1 minute intraday; fallback 5 minutes).


Historical snapshots for charts and backtests.


Security & Multi-tenant


Clerk authentication (email/OAuth).


Supabase Row-Level Security (RLS) per user.



2) Architecture & Application Flow
Frontend (Next.js / App Router)
Pages: /dashboard, /watchlists/[id], /alerts, /settings/integrations.


Components: WatchlistGrid, TickerCard, AlertEditor, PriceChart, SentimentBadge.


Realtime: Supabase Realtime to stream new price_snapshots to the UI.


Backend (Supabase)
Tables (RLS on): profiles, symbols, watchlists, watchlist_items, alerts, alert_events, price_snapshots, channels, integrations.


Edge Functions


prices-ingest — fetch provider data → insert price_snapshots.


alerts-evaluator — evaluate active alerts against new prices → write alert_events → deliver via WA/Telegram.


nl-alert-parser — NL text → alert JSON rules (AI SDK server-side).


send-notification — internal sender for WA/Telegram.


Schedules


Supabase Scheduled Functions: prices-ingest (/1 min), alerts-evaluator (/1 min).


Integrations


WhatsApp via WAHA HTTP (/messages).


Telegram via Bot API (sendMessage).


Observability


Supabase logs; webhook_logs table for delivery success/failure.


Price → Alert Flow
Cron calls prices-ingest → upsert to price_snapshots (latest + history).


Cron/trigger calls alerts-evaluator → checks conditions.


On match → insert alert_events (status sent/pending) → send WA/Telegram → update status.



3) Database Schema (concise)
App timezone UX: Asia/Jakarta. DB stores UTC (timestamptz).
3.1 profiles
user_id uuid PK (Clerk sub)


email text unique, display_name text


created_at timestamptz, updated_at timestamptz


RLS: owner-only (auth.jwt()->>'sub' = user_id::text).

3.2 symbols
id bigserial PK


ticker text, exchange text (unique pair)


name text, sector text?, currency text (IDR/USD)


is_active boolean


(Public read optional; write via service role.)

3.3 watchlists
id uuid PK


user_id uuid FK -> profiles.user_id


name text, created_at timestamptz


RLS: owner-only.

3.4 watchlist_items
id bigserial PK


watchlist_id uuid FK -> watchlists.id


symbol_id bigint FK -> symbols.id


note text?, position int


Unique (watchlist_id, symbol_id)


RLS: owner via join to watchlists.user_id.

3.5 alerts
id uuid PK


user_id uuid FK


symbol_id bigint FK


active boolean


name text


rule jsonb


cross: { "type":"cross", "direction":"above|below", "price":10000, "throttle_sec":300? }


pct_change: { "type":"pct_change", "window":"1h|1d|7d", "threshold":-3, "throttle_sec"?:300 }


range_break: { "type":"range_break", "window":"7d|30d|52w", "side":"high|low", "throttle_sec"?:300 }


channels jsonb (e.g., {"whatsapp":true,"telegram":true})


last_fired_at timestamptz?, created_at timestamptz


RLS: owner-only.

3.6 alert_events
id bigserial PK


alert_id uuid FK -> alerts.id


fired_at timestamptz (default now)


payload jsonb (price context, rule, reason)


status text enum pending|sent|failed


error text?


RLS: owner read via join alerts.user_id.

3.7 price_snapshots
id bigserial PK


symbol_id bigint FK


ts timestamptz


price numeric(18,6)


open/high/low numeric(18,6)?


volume numeric?


Unique (symbol_id, ts)


Index (symbol_id, ts desc)


View: latest_price_per_symbol (distinct on symbol_id).
(Typically no RLS; exposed via restricted view.)

3.8 channels
id uuid PK


user_id uuid FK


type text enum whatsapp|telegram


config jsonb


WA: { "waha_url":"...", "token":"...", "phone":"..." }


TG: { "bot_token":"...", "chat_id":"..." }


verified boolean, created_at timestamptz


RLS: owner-only.

3.9 integrations
id uuid PK


user_id uuid FK


provider text (price_provider, news_provider, etc.)


config jsonb (API key, plan, base URL)


created_at timestamptz


RLS: owner-only.

3.10 webhook_logs (optional)
id bigserial PK


channel_id uuid FK -> channels.id


requested_at timestamptz


request jsonb, response jsonb, status_code int


(Service role writes; user can read own via join.)

4) API & Edge Functions (Overview)
POST /functions/v1/nl-alert-parser
 Input: { "text": "BBCA breaks 10000 or -3% daily" }
 Output: { "ticker":"BBCA","exchange":"IDX","rules":[ ... ] }


POST /functions/v1/prices-ingest (cron/service only)
 Fetch provider data → batch upsert price_snapshots.


POST /functions/v1/alerts-evaluator (cron/service only)
 Evaluate active alerts → write alert_events → send notifications.


POST /functions/v1/send-notification (internal)
 Input: { "channel":"whatsapp|telegram", "config":{...}, "text":"..." }
 Sends via WAHA / Telegram.



5) Alert Evaluation Logic (Pseudo)
for each symbol with a new snapshot:
  P = latest price
  for each active alert on that symbol:
    if last_fired_at within throttle_sec -> skip

    match rule:
      - cross:
          prev = previous price
          above: prev <= level && P > level
          below: prev >= level && P < level
      - pct_change:
          P0 = price at (now - window)
          pct = (P - P0)/P0 * 100
          match if pct >= threshold (or <= for negative thresholds)
      - range_break:
          compute max/min over window
          match if P >= high (side=high) or P <= low (side=low)

    if matched:
      insert alert_events (payload includes reason)
      send WA/TG via user’s verified channels
      set last_fired_at = now()


6) UI/UX (Quick Sketch)
Dashboard


Header with counts: watchlists, active alerts, “last update HH:mm:ss WIB”.


Grid of ticker cards: Ticker | Price | %D | sparkline | “+ Alert”.


Alert Editor


Tabs: Price Cross | % Change | Range Break | Advanced (JSON).


Live preview against last 7 days for quick sanity checks.


Settings → Integrations


WhatsApp: WAHA base URL, token, phone; “Test” button.


Telegram: bot token & chat_id; “Test” button.



7) Security & RLS (Patterns)
For role authenticated:
profiles, watchlists, alerts, channels, integrations: owner-only (compare auth.jwt()->>'sub' to user_id::text).


watchlist_items: owner via join to watchlists.user_id.


alert_events: owner read via join to alerts.user_id.


price_snapshots: service write; expose read through a limited view.



8) Scheduling & Performance
Cron: prices-ingest and alerts-evaluator every 1 minute (or relax to 2–5 minutes).


Indexes: (symbol_id, ts desc) on price_snapshots; optional materialized view for “latest”.


Retention: keep intraday data for 30–90 days; roll up to daily aggregates for long-term charts.



9) WhatsApp & Telegram Integration
WhatsApp (WAHA)


Store waha_url, token, phone in channels.config.


Send: POST {waha_url}/messages with { phone, message, token }.


Telegram


Store bot_token, chat_id.


Send: POST https://api.telegram.org/bot{bot_token}/sendMessage with { chat_id, text }.



10) Optional Roadmap
Portfolio & PnL (broker CSV import).


Risk alerts (e.g., daily drawdown > X%).


News feed + sentiment per ticker.


Screener (RSI, MA cross, volume spikes).


PWA & push notifications (mobile-first).



If you want, I can also provide:
the Supabase SQL (DDL + RLS) file,


Edge Functions code templates,


and a minimal Next.js scaffold with Clerk & Tailwind wired up—already aligned with this spec.