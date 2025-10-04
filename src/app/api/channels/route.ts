import { createSupabaseServerClient } from "@/lib/supabase"
import { NextRequest, NextResponse } from "next/server"

export async function GET() {
  try {
    const supabase = await createSupabaseServerClient()

    const { data: channels, error } = await supabase
      .from('channels')
      .select('*')
      .order('created_at', { ascending: false })

    if (error) {
      return NextResponse.json({ error: error.message }, { status: 500 })
    }

    return NextResponse.json({ channels })
  } catch (error) {
    console.error('Error fetching channels:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}

export async function POST(request: NextRequest) {
  try {
    const supabase = await createSupabaseServerClient()
    const body = await request.json()

    const { type, config } = body

    if (!type || !config) {
      return NextResponse.json({ error: 'Missing required fields: type, config' }, { status: 400 })
    }

    // Validate config based on type
    if (type === 'whatsapp') {
      if (!config.waha_url || !config.token || !config.phone) {
        return NextResponse.json({ error: 'WhatsApp config requires waha_url, token, and phone' }, { status: 400 })
      }
    } else if (type === 'telegram') {
      if (!config.bot_token || !config.chat_id) {
        return NextResponse.json({ error: 'Telegram config requires bot_token and chat_id' }, { status: 400 })
      }
    } else {
      return NextResponse.json({ error: 'Invalid channel type' }, { status: 400 })
    }

    const { data: channel, error } = await supabase
      .from('channels')
      .insert([{ type, config }])
      .select()
      .single()

    if (error) {
      return NextResponse.json({ error: error.message }, { status: 500 })
    }

    return NextResponse.json({ channel })
  } catch (error) {
    console.error('Error creating channel:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}