import { createSupabaseServerClient } from "@/lib/supabase"
import { NextRequest, NextResponse } from "next/server"

export async function GET() {
  try {
    const supabase = await createSupabaseServerClient()

    const { data: alerts, error } = await supabase
      .from('alerts')
      .select(`
        *,
        symbols (
          ticker,
          exchange
        )
      `)
      .order('created_at', { ascending: false })

    if (error) {
      return NextResponse.json({ error: error.message }, { status: 500 })
    }

    // Transform the data to match the interface
    const transformedAlerts = alerts.map(alert => ({
      id: alert.id,
      name: alert.name,
      symbol: `${alert.symbols.ticker}:${alert.symbols.exchange}`,
      active: alert.active,
      last_fired_at: alert.last_fired_at,
      created_at: alert.created_at
    }))

    return NextResponse.json({ alerts: transformedAlerts })
  } catch (error) {
    console.error('Error fetching alerts:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}

export async function POST(request: NextRequest) {
  try {
    const supabase = await createSupabaseServerClient()
    const body = await request.json()

    const { name, symbol_id, rule, channels, throttle_seconds } = body

    if (!name || !symbol_id || !rule) {
      return NextResponse.json({
        error: 'Missing required fields: name, symbol_id, rule'
      }, { status: 400 })
    }

    const { data: alert, error } = await supabase
      .from('alerts')
      .insert([{
        name,
        symbol_id,
        rule,
        channels: channels || { whatsapp: false, telegram: false },
        throttle_seconds: throttle_seconds || 300
      }])
      .select()
      .single()

    if (error) {
      return NextResponse.json({ error: error.message }, { status: 500 })
    }

    return NextResponse.json({ alert })
  } catch (error) {
    console.error('Error creating alert:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}