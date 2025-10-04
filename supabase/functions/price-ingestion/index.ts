import { serve } from "https://deno.land/std@0.168.0/http/server.ts"
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2'

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
}

serve(async (req) => {
  // Handle CORS preflight
  if (req.method === 'OPTIONS') {
    return new Response('ok', { headers: corsHeaders })
  }

  try {
    const supabase = createClient(
      Deno.env.get('SUPABASE_URL')!,
      Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!
    )

    // Fetch all active symbols
    const { data: symbols, error: symbolsError } = await supabase
      .from('symbols')
      .select('*')
      .eq('is_active', true)

    if (symbolsError) throw symbolsError

    if (!symbols || symbols.length === 0) {
      return new Response(JSON.stringify({ message: 'No active symbols found' }), {
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        status: 200
      })
    }

    // Simulate fetching prices from external API
    // In production, replace with actual API calls to Alpha Vantage, Yahoo Finance, etc.
    const priceUpdates = symbols.map(symbol => ({
      symbol_id: symbol.id,
      price: Math.random() * 1000 + 100, // Simulated price
      open_price: Math.random() * 1000 + 100,
      high_price: Math.random() * 1000 + 100,
      low_price: Math.random() * 1000 + 100,
      volume: Math.floor(Math.random() * 1000000),
      timestamp: new Date().toISOString()
    }))

    // Insert price snapshots
    const { error: snapshotError } = await supabase
      .from('price_snapshots')
      .insert(priceUpdates.map(update => ({
        symbol_id: update.symbol_id,
        price: update.price,
        open_price: update.open_price,
        high_price: update.high_price,
        low_price: update.low_price,
        volume: update.volume,
        timestamp: update.timestamp
      })))

    if (snapshotError) throw snapshotError

    // Update latest prices
    for (const update of priceUpdates) {
      const { error: upsertError } = await supabase
        .from('latest_prices')
        .upsert({
          symbol_id: update.symbol_id,
          price: update.price,
          open_price: update.open_price,
          high_price: update.high_price,
          low_price: update.low_price,
          volume: update.volume,
          ts: update.timestamp
        }, {
          onConflict: 'symbol_id'
        })

      if (upsertError) throw upsertError
    }

    return new Response(JSON.stringify({
      message: 'Price ingestion completed',
      symbols_processed: symbols.length,
      price_updates: priceUpdates.length
    }), {
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      status: 200
    })

  } catch (error) {
    console.error('Error in price ingestion:', error)
    return new Response(JSON.stringify({ error: error.message }), {
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      status: 500
    })
  }
})