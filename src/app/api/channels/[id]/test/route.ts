import { createSupabaseServerClient } from "@/lib/supabase"
import { NextRequest, NextResponse } from "next/server"

export async function POST(request: NextRequest, context: { params: Promise<{ id: string }> }) {
  const params = await context.params
  try {
    const supabase = await createSupabaseServerClient()
    const channelId = params.id

    // First, get the channel details
    const { data: channel, error: channelError } = await supabase
      .from('channels')
      .select('*')
      .eq('id', channelId)
      .single()

    if (channelError || !channel) {
      return NextResponse.json({ error: 'Channel not found' }, { status: 404 })
    }

    // Send a test message based on channel type
    let testSuccess = false
    let errorMessage = ''

    if (channel.type === 'whatsapp') {
      const { waha_url, token, phone } = channel.config as { waha_url: string; token: string; phone: string }

      try {
        const response = await fetch(`${waha_url}/api/sendText`, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${token}`
          },
          body: JSON.stringify({
            chatId: `${phone}@c.us`,
            text: '🔔 Test message from Techsped Stock Alerts - This is a test notification'
          })
        })

        if (response.ok) {
          testSuccess = true
        } else {
          const errorData = await response.json()
          errorMessage = errorData.message || 'Failed to send WhatsApp message'
        }
      } catch (error) {
        errorMessage = `WhatsApp API error: ${error instanceof Error ? error.message : 'Unknown error'}`
      }
    } else if (channel.type === 'telegram') {
      const { bot_token, chat_id } = channel.config as { bot_token: string; chat_id: string }

      try {
        const response = await fetch(`https://api.telegram.org/bot${bot_token}/sendMessage`, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json'
          },
          body: JSON.stringify({
            chat_id: chat_id,
            text: '🔔 Test message from Techsped Stock Alerts - This is a test notification'
          })
        })

        if (response.ok) {
          testSuccess = true
        } else {
          const errorData = await response.json()
          errorMessage = errorData.description || 'Failed to send Telegram message'
        }
      } catch (error) {
        errorMessage = `Telegram API error: ${error instanceof Error ? error.message : 'Unknown error'}`
      }
    }

    // Update channel verification status
    await supabase
      .from('channels')
      .update({ verified: testSuccess })
      .eq('id', channelId)

    if (testSuccess) {
      return NextResponse.json({ success: true, message: 'Test message sent successfully' })
    } else {
      return NextResponse.json({
        success: false,
        error: errorMessage || 'Failed to send test message'
      }, { status: 400 })
    }
  } catch (error) {
    console.error('Error testing channel:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}