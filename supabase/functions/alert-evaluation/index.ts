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

    // Get all active alerts
    const { data: alerts, error: alertsError } = await supabase
      .from('alerts')
      .select(`
        *,
        symbols (
          id,
          ticker,
          exchange,
          name
        )
      `)
      .eq('active', true)

    if (alertsError) throw alertsError

    if (!alerts || alerts.length === 0) {
      return new Response(JSON.stringify({ message: 'No active alerts found' }), {
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        status: 200
      })
    }

    let triggeredAlerts = 0

    for (const alert of alerts) {
      try {
        // Get latest price for the symbol
        const { data: latestPrice, error: priceError } = await supabase
          .from('latest_prices')
          .select('*')
          .eq('symbol_id', alert.symbol_id)
          .single()

        if (priceError || !latestPrice) {
          console.log(`No price data for symbol ${alert.symbol_id}`)
          continue
        }

        // Get previous price for comparison
        const { data: previousPrice, error: prevPriceError } = await supabase
          .from('price_snapshots')
          .select('*')
          .eq('symbol_id', alert.symbol_id)
          .order('timestamp', { ascending: false })
          .limit(2)

        if (prevPriceError) {
          console.log(`Error getting previous price for symbol ${alert.symbol_id}`)
          continue
        }

        let shouldTrigger = false
        const rule = alert.rule as any

        // Evaluate alert based on rule type
        switch (rule.type) {
          case 'cross':
            if (rule.direction === 'above' && latestPrice.price >= rule.price) {
              shouldTrigger = true
            } else if (rule.direction === 'below' && latestPrice.price <= rule.price) {
              shouldTrigger = true
            }
            break

          case 'pct_change':
            if (previousPrice && previousPrice.length > 1) {
              const prevPrice = previousPrice[1].price
              const changePercent = ((latestPrice.price - prevPrice) / prevPrice) * 100

              if (Math.abs(changePercent) >= rule.threshold) {
                shouldTrigger = true
              }
            }
            break

          case 'range_break':
            const timeWindow = rule.window
            let rangeStart = new Date()

            switch (timeWindow) {
              case '7d':
                rangeStart.setDate(rangeStart.getDate() - 7)
                break
              case '30d':
                rangeStart.setDate(rangeStart.getDate() - 30)
                break
              case '52w':
                rangeStart.setFullYear(rangeStart.getFullYear() - 1)
                break
            }

            const { data: rangeData, error: rangeError } = await supabase
              .from('price_snapshots')
              .select('price')
              .eq('symbol_id', alert.symbol_id)
              .gte('timestamp', rangeStart.toISOString())

            if (!rangeError && rangeData && rangeData.length > 0) {
              const prices = rangeData.map(d => d.price)
              const rangeHigh = Math.max(...prices)
              const rangeLow = Math.min(...prices)

              if (rule.side === 'high' && latestPrice.price > rangeHigh) {
                shouldTrigger = true
              } else if (rule.side === 'low' && latestPrice.price < rangeLow) {
                shouldTrigger = true
              }
            }
            break
        }

        // Check throttle
        if (shouldTrigger) {
          const now = new Date()
          const throttleSeconds = alert.throttle_seconds || 300
          const lastFired = alert.last_fired_at ? new Date(alert.last_fired_at) : null

          if (!lastFired || (now.getTime() - lastFired.getTime()) / 1000 >= throttleSeconds) {
            // Record alert event
            const { error: eventError } = await supabase
              .from('alert_events')
              .insert({
                alert_id: alert.id,
                triggered_at: now.toISOString(),
                price_at_trigger: latestPrice.price,
                message: generateAlertMessage(alert, latestPrice.price)
              })

            if (eventError) {
              console.error('Error recording alert event:', eventError)
              continue
            }

            // Update alert last fired time
            const { error: updateError } = await supabase
              .from('alerts')
              .update({ last_fired_at: now.toISOString() })
              .eq('id', alert.id)

            if (updateError) {
              console.error('Error updating alert last fired time:', updateError)
              continue
            }

            // Send notifications
            await sendNotifications(supabase, alert, latestPrice.price)

            triggeredAlerts++
          }
        }

      } catch (alertError) {
        console.error(`Error processing alert ${alert.id}:`, alertError)
        continue
      }
    }

    return new Response(JSON.stringify({
      message: 'Alert evaluation completed',
      alerts_processed: alerts.length,
      alerts_triggered: triggeredAlerts
    }), {
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      status: 200
    })

  } catch (error) {
    console.error('Error in alert evaluation:', error)
    return new Response(JSON.stringify({ error: error.message }), {
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      status: 500
    })
  }
})

function generateAlertMessage(alert: any, currentPrice: number): string {
  const rule = alert.rule
  const symbol = alert.symbols

  switch (rule.type) {
    case 'cross':
      return `${symbol.ticker} crossed ${rule.direction} $${rule.price} (current: $${currentPrice.toFixed(2)})`

    case 'pct_change':
      return `${symbol.ticker} moved ${rule.threshold}% (current: $${currentPrice.toFixed(2)})`

    case 'range_break':
      return `${symbol.ticker} broke ${rule.side} of ${rule.window} range (current: $${currentPrice.toFixed(2)})`

    default:
      return `Alert triggered for ${symbol.ticker} (current: $${currentPrice.toFixed(2)})`
  }
}

async function sendNotifications(supabase: any, alert: any, price: number) {
  try {
    // Get user's notification channels
    const { data: channels, error: channelsError } = await supabase
      .from('channels')
      .select('*')
      .eq('user_id', alert.user_id)
      .eq('verified', true)

    if (channelsError || !channels) return

    const message = generateAlertMessage(alert, price)

    for (const channel of channels) {
      try {
        if (alert.channels.whatsapp && channel.type === 'whatsapp') {
          await sendWhatsAppNotification(channel, message)
        }

        if (alert.channels.telegram && channel.type === 'telegram') {
          await sendTelegramNotification(channel, message)
        }
      } catch (notificationError) {
        console.error(`Error sending ${channel.type} notification:`, notificationError)
      }
    }
  } catch (error) {
    console.error('Error in sendNotifications:', error)
  }
}

async function sendWhatsAppNotification(channel: any, message: string) {
  const { waha_url, token, phone } = channel.config

  const response = await fetch(`${waha_url}/api/sendText`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${token}`
    },
    body: JSON.stringify({
      chatId: `${phone}@c.us`,
      text: `🔔 ${message}`
    })
  })

  if (!response.ok) {
    throw new Error(`WhatsApp notification failed: ${response.statusText}`)
  }
}

async function sendTelegramNotification(channel: any, message: string) {
  const { bot_token, chat_id } = channel.config

  const response = await fetch(`https://api.telegram.org/bot${bot_token}/sendMessage`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json'
    },
    body: JSON.stringify({
      chat_id: chat_id,
      text: `🔔 ${message}`
    })
  })

  if (!response.ok) {
    throw new Error(`Telegram notification failed: ${response.statusText}`)
  }
}