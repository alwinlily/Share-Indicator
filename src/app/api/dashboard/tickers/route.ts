import { createSupabaseServerClient } from "@/lib/supabase"
import { NextResponse } from "next/server"

export async function GET() {
  try {
    const supabase = await createSupabaseServerClient()

    // Get all user's watchlists
    const { data: watchlists, error: watchlistsError } = await supabase
      .from('watchlists')
      .select('id')

    if (watchlistsError) {
      console.error('Error fetching watchlists:', watchlistsError)
      return NextResponse.json({ error: watchlistsError.message }, { status: 500 })
    }

    if (!watchlists || watchlists.length === 0) {
      return NextResponse.json({
        tickers: [],
        last_update: new Date().toISOString()
      })
    }

    const watchlistIds = watchlists.map(w => w.id)

    // Get all watchlist items for user's watchlists
    const { data: watchlistItems, error: itemsError } = await supabase
      .from('watchlist_items')
      .select(`
        symbol_id,
        symbols (
          id,
          ticker,
          exchange,
          name,
          currency
        )
      `)
      .in('watchlist_id', watchlistIds)

    if (itemsError) {
      console.error('Error fetching watchlist items:', itemsError)
      return NextResponse.json({ error: itemsError.message }, { status: 500 })
    }

    if (!watchlistItems || watchlistItems.length === 0) {
      return NextResponse.json({
        tickers: [],
        last_update: new Date().toISOString()
      })
    }

    // Get unique symbol IDs
    const symbolIds = [...new Set(watchlistItems.map(item => item.symbol_id))]

    // Get latest prices for all symbols
    const { data: latestPrices, error: pricesError } = await supabase
      .from('latest_prices')
      .select('*')
      .in('symbol_id', symbolIds)

    if (pricesError) {
      console.error('Error fetching latest prices:', pricesError)
      return NextResponse.json({ error: pricesError.message }, { status: 500 })
    }

    // Combine symbol data with price data
    const tickers = watchlistItems.map(item => {
      const symbol = (item as unknown as { symbols: { id: number; ticker: string; exchange: string; name: string; currency: string } }).symbols
      const price = latestPrices?.find(p => p.symbol_id === item.symbol_id)

      return {
        symbol_id: symbol.id,
        symbol: symbol.ticker,
        exchange: symbol.exchange,
        name: symbol.name || '',
        current_price: price?.price || 0,
        open_price: price?.open_price || 0,
        high_price: price?.high_price || 0,
        low_price: price?.low_price || 0,
        volume: price?.volume || 0,
        change_percent: price?.open_price && price?.price
          ? ((price.price - price.open_price) / price.open_price * 100)
          : 0,
        updated_at: price?.ts || new Date().toISOString()
      }
    })

    // Remove duplicates based on symbol_id
    const uniqueTickers = tickers.filter((ticker, index, self) =>
      index === self.findIndex(t => t.symbol_id === ticker.symbol_id)
    )

    return NextResponse.json({
      tickers: uniqueTickers,
      last_update: new Date().toISOString()
    })
  } catch (error) {
    console.error('Error fetching dashboard tickers:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}