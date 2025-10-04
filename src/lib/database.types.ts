export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[]

// Alert rule types
export interface AlertRule {
  type: 'cross' | 'pct_change' | 'range_break';
  direction?: 'above' | 'below';
  price?: number;
  window?: '1h' | '1d' | '7d' | '30d' | '52w';
  threshold?: number;
  side?: 'high' | 'low';
  throttle_sec?: number;
}

// Channel configuration types
export interface WhatsAppConfig {
  waha_url: string;
  token: string;
  phone: string;
}

export interface TelegramConfig {
  bot_token: string;
  chat_id: string;
}

// Integration types
export interface PriceProviderConfig {
  api_key: string;
  base_url?: string;
  plan?: string;
  requests_per_minute?: number;
}

// UI Component types
export interface TickerCard {
  symbol: string;
  exchange: string;
  name: string;
  currentPrice: number;
  previousPrice: number;
  changePercent: number;
  highPrice: number;
  lowPrice: number;
  volume: number;
  sparklineData: number[];
}

export interface Watchlist {
  id: string;
  name: string;
  description?: string;
  items: WatchlistItem[];
  created_at: string;
}

export interface WatchlistItem {
  id: number;
  symbol: string;
  exchange: string;
  name: string;
  note?: string;
  position: number;
  added_at: string;
}

export interface Alert {
  id: string;
  name: string;
  symbol: string;
  exchange: string;
  active: boolean;
  rule: AlertRule;
  channels: { whatsapp: boolean; telegram: boolean };
  last_fired_at?: string;
  throttle_seconds: number;
  created_at: string;
}

// Helper types
export type AlertRuleType = AlertRule['type'];
export type ChannelType = 'whatsapp' | 'telegram';
export type AlertStatus = 'pending' | 'sent' | 'failed';
export type AlertChannel = keyof Alert['channels'];

export interface Database {
  public: {
    Tables: {
      profiles: {
        Row: {
          user_id: string
          email: string
          full_name: string | null
          default_currency: string
          timezone: string
          created_at: string
        }
        Insert: {
          user_id: string
          email: string
          full_name?: string | null
          default_currency?: string
          timezone?: string
          created_at?: string
        }
        Update: {
          user_id?: string
          email?: string
          full_name?: string | null
          default_currency?: string
          timezone?: string
          created_at?: string
        }
      }
      wallets: {
        Row: {
          id: string
          user_id: string
          name: string
          type: 'cash' | 'bank' | 'ewallet' | 'investment'
          opening_balance: number
          currency: string
          is_archived: boolean
          created_at: string
        }
        Insert: {
          user_id: string
          name: string
          type: 'cash' | 'bank' | 'ewallet' | 'investment'
          opening_balance?: number
          currency?: string
          is_archived?: boolean
          created_at?: string
        }
        Update: {
          id?: string
          user_id?: string
          name?: string
          type?: 'cash' | 'bank' | 'ewallet' | 'investment'
          opening_balance?: number
          currency?: string
          is_archived?: boolean
          created_at?: string
        }
      }
      categories: {
        Row: {
          id: string
          user_id: string
          name: string
          kind: 'expense' | 'income' | 'investment'
          color: string | null
          created_at: string
        }
        Insert: {
          user_id: string
          name: string
          kind: 'expense' | 'income' | 'investment'
          color?: string | null
          created_at?: string
        }
        Update: {
          id?: string
          user_id?: string
          name?: string
          kind?: 'expense' | 'income' | 'investment'
          color?: string | null
          created_at?: string
        }
      }
      counterparties: {
        Row: {
          id: string
          user_id: string
          display_name: string
          phone: string | null
          email: string | null
          notes: string | null
          created_at: string
        }
        Insert: {
          user_id: string
          display_name: string
          phone?: string | null
          email?: string | null
          notes?: string | null
          created_at?: string
        }
        Update: {
          id?: string
          user_id?: string
          display_name?: string
          phone?: string | null
          email?: string | null
          notes?: string | null
          created_at?: string
        }
      }
      transactions: {
        Row: {
          id: string
          user_id: string
          txn_date: string
          type: 'expense' | 'income' | 'transfer' | 'investment' | 'receivable' | 'payable' | 'repayment_in' | 'repayment_out'
          amount: number
          currency: string
          wallet_id: string | null
          category_id: string | null
          counterparty_id: string | null
          description: string | null
          tags: string[]
          attachment_url: string | null
          meta: Json
          from_wallet_id: string | null
          to_wallet_id: string | null
          created_at: string
          updated_at: string
        }
        Insert: {
          user_id: string
          txn_date: string
          type: 'expense' | 'income' | 'transfer' | 'investment' | 'receivable' | 'payable' | 'repayment_in' | 'repayment_out'
          amount: number
          currency?: string
          wallet_id?: string | null
          category_id?: string | null
          counterparty_id?: string | null
          description?: string | null
          tags?: string[]
          attachment_url?: string | null
          meta?: Json
          from_wallet_id?: string | null
          to_wallet_id?: string | null
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          user_id?: string
          txn_date?: string
          type?: 'expense' | 'income' | 'transfer' | 'investment' | 'receivable' | 'payable' | 'repayment_in' | 'repayment_out'
          amount?: number
          currency?: string
          wallet_id?: string | null
          category_id?: string | null
          counterparty_id?: string | null
          description?: string | null
          tags?: string[]
          attachment_url?: string | null
          meta?: Json
          from_wallet_id?: string | null
          to_wallet_id?: string | null
          created_at?: string
          updated_at?: string
        }
      }
      debts: {
        Row: {
          id: string
          user_id: string
          direction: 'receivable' | 'payable'
          counterparty_id: string
          principal: number
          currency: string
          start_date: string
          due_date: string | null
          status: 'open' | 'partial' | 'closed' | 'overdue'
          notes: string | null
          created_at: string
        }
        Insert: {
          user_id: string
          direction: 'receivable' | 'payable'
          counterparty_id: string
          principal: number
          currency?: string
          start_date?: string
          due_date?: string | null
          status?: 'open' | 'partial' | 'closed' | 'overdue'
          notes?: string | null
          created_at?: string
        }
        Update: {
          id?: string
          user_id?: string
          direction?: 'receivable' | 'payable'
          counterparty_id?: string
          principal?: number
          currency?: string
          start_date?: string
          due_date?: string | null
          status?: 'open' | 'partial' | 'closed' | 'overdue'
          notes?: string | null
          created_at?: string
        }
      }
      debt_payments: {
        Row: {
          id: string
          user_id: string
          debt_id: string
          transaction_id: string | null
          amount: number
          paid_at: string
          method: string | null
          created_at: string
        }
        Insert: {
          user_id: string
          debt_id: string
          transaction_id?: string | null
          amount: number
          paid_at: string
          method?: string | null
          created_at?: string
        }
        Update: {
          id?: string
          user_id?: string
          debt_id?: string
          transaction_id?: string | null
          amount?: number
          paid_at?: string
          method?: string | null
          created_at?: string
        }
      }
      reminders: {
        Row: {
          id: string
          user_id: string
          type: 'debt' | 'generic'
          debt_id: string | null
          title: string
          message: string | null
          channel: string[]
          due_at: string
          recur_rule: string | null
          is_active: boolean
          last_fired_at: string | null
          created_at: string
        }
        Insert: {
          user_id: string
          type: 'debt' | 'generic'
          debt_id?: string | null
          title: string
          message?: string | null
          channel?: string[]
          due_at: string
          recur_rule?: string | null
          is_active?: boolean
          last_fired_at?: string | null
          created_at?: string
        }
        Update: {
          id?: string
          user_id?: string
          type?: 'debt' | 'generic'
          debt_id?: string | null
          title?: string
          message?: string | null
          channel?: string[]
          due_at?: string
          recur_rule?: string | null
          is_active?: boolean
          last_fired_at?: string | null
          created_at?: string
        }
      }
      reminder_logs: {
        Row: {
          id: string
          user_id: string
          reminder_id: string
          fired_at: string
          status: string
          response: Json
        }
        Insert: {
          user_id: string
          reminder_id: string
          fired_at?: string
          status: string
          response?: Json
        }
        Update: {
          id?: string
          user_id?: string
          reminder_id?: string
          fired_at?: string
          status?: string
          response?: Json
        }
      }
      audit_logs: {
        Row: {
          id: string
          user_id: string
          table_name: string
          row_id: string
          action: 'insert' | 'update' | 'delete'
          diff: Json
          created_at: string
        }
        Insert: {
          user_id: string
          table_name: string
          row_id: string
          action: 'insert' | 'update' | 'delete'
          diff?: Json
          created_at?: string
        }
        Update: {
          id?: string
          user_id?: string
          table_name?: string
          row_id?: string
          action?: 'insert' | 'update' | 'delete'
          diff?: Json
          created_at?: string
        }
      }
      symbols: {
        Row: {
          id: number
          ticker: string
          exchange: string
          name: string | null
          sector: string | null
          currency: string
          is_active: boolean
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: number
          ticker: string
          exchange: string
          name?: string | null
          sector?: string | null
          currency?: string
          is_active?: boolean
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: number
          ticker?: string
          exchange?: string
          name?: string | null
          sector?: string | null
          currency?: string
          is_active?: boolean
          created_at?: string
          updated_at?: string
        }
      }
      watchlists: {
        Row: {
          id: string
          user_id: string
          name: string
          description: string | null
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          user_id: string
          name: string
          description?: string | null
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          user_id?: string
          name?: string
          description?: string | null
          created_at?: string
          updated_at?: string
        }
      }
      watchlist_items: {
        Row: {
          id: number
          watchlist_id: string
          symbol_id: number
          note: string | null
          position: number
          added_at: string
        }
        Insert: {
          id?: number
          watchlist_id: string
          symbol_id: number
          note?: string | null
          position?: number
          added_at?: string
        }
        Update: {
          id?: number
          watchlist_id?: string
          symbol_id?: number
          note?: string | null
          position?: number
          added_at?: string
        }
      }
      price_snapshots: {
        Row: {
          id: number
          symbol_id: number
          ts: string
          price: number
          open_price: number | null
          high_price: number | null
          low_price: number | null
          volume: number | null
          source: string
          created_at: string
        }
        Insert: {
          id?: number
          symbol_id: number
          ts: string
          price: number
          open_price?: number | null
          high_price?: number | null
          low_price?: number | null
          volume?: number | null
          source?: string
          created_at?: string
        }
        Update: {
          id?: number
          symbol_id?: number
          ts?: string
          price?: number
          open_price?: number | null
          high_price?: number | null
          low_price?: number | null
          volume?: number | null
          source?: string
          created_at?: string
        }
      }
      alerts: {
        Row: {
          id: string
          user_id: string
          symbol_id: number
          name: string
          active: boolean
          rule: Json
          channels: Json
          last_fired_at: string | null
          throttle_seconds: number
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          user_id: string
          symbol_id: number
          name: string
          active?: boolean
          rule: Json
          channels?: Json
          last_fired_at?: string | null
          throttle_seconds?: number
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          user_id?: string
          symbol_id?: number
          name?: string
          active?: boolean
          rule?: Json
          channels?: Json
          last_fired_at?: string | null
          throttle_seconds?: number
          created_at?: string
          updated_at?: string
        }
      }
      alert_events: {
        Row: {
          id: number
          alert_id: string
          fired_at: string
          payload: Json
          status: string
          error: string | null
          created_at: string
        }
        Insert: {
          id?: number
          alert_id: string
          fired_at?: string
          payload: Json
          status?: string
          error?: string | null
          created_at?: string
        }
        Update: {
          id?: number
          alert_id?: string
          fired_at?: string
          payload?: Json
          status?: string
          error?: string | null
          created_at?: string
        }
      }
      channels: {
        Row: {
          id: string
          user_id: string
          type: string
          config: Json
          verified: boolean
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          user_id: string
          type: string
          config: Json
          verified?: boolean
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          user_id?: string
          type?: string
          config?: Json
          verified?: boolean
          created_at?: string
          updated_at?: string
        }
      }
      integrations: {
        Row: {
          id: string
          user_id: string
          provider: string
          config: Json
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          user_id: string
          provider: string
          config: Json
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          user_id?: string
          provider?: string
          config?: Json
          created_at?: string
          updated_at?: string
        }
      }
      webhook_logs: {
        Row: {
          id: number
          channel_id: string | null
          requested_at: string
          request: Json
          response: Json | null
          status_code: number | null
          error_text: string | null
        }
        Insert: {
          id?: number
          channel_id?: string | null
          requested_at?: string
          request: Json
          response?: Json | null
          status_code?: number | null
          error_text?: string | null
        }
        Update: {
          id?: number
          channel_id?: string | null
          requested_at?: string
          request?: Json
          response?: Json | null
          status_code?: number | null
          error_text?: string | null
        }
      }
    }
    Views: {
      latest_prices: {
        Row: {
          symbol_id: number
          ts: string
          price: number
          open_price: number | null
          high_price: number | null
          low_price: number | null
          volume: number | null
          source: string
          created_at: string
        }
      }
    }
    Functions: {
      user_owns_watchlist: {
        Args: [watchlist_id: string, user_id: string]
        Returns: boolean
      }
      user_owns_alert: {
        Args: [alert_id: string, user_id: string]
        Returns: boolean
      }
      user_owns_channel: {
        Args: [channel_id: string, user_id: string]
        Returns: boolean
      }
    }
    Enums: {
      [_ in never]: never
    }
    CompositeTypes: {
      [_ in never]: never
    }
  }
}