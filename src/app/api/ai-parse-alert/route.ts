import { createSupabaseServerClient } from "@/lib/supabase"
import { openai } from "@ai-sdk/openai"
import { streamText } from "ai"
import { NextRequest, NextResponse } from "next/server"

export async function POST(request: NextRequest) {
  try {
    const supabase = await createSupabaseServerClient()
    const body = await request.json()
    const { userInput } = body

    if (!userInput) {
      return NextResponse.json({ error: 'Missing user input' }, { status: 400 })
    }

    // Get available symbols for context
    const { data: symbols, error: symbolsError } = await supabase
      .from('symbols')
      .select('ticker, name, exchange')
      .eq('is_active', true)
      .limit(50)

    if (symbolsError) {
      console.error('Error fetching symbols:', symbolsError)
    }

    const symbolsContext = symbols ? symbols.map(s => `${s.ticker}:${s.exchange} - ${s.name}`).join('\n') : ''

    // Create the AI prompt
    const systemPrompt = `You are an AI assistant for Techsped Stock Alerts, a stock market alerting system. Your job is to parse natural language user input into structured alert configurations.

Available symbols:
${symbolsContext}

Alert rule types:
1. "cross" - Price crosses above or below a specific level
   Examples: "alert me when AAPL crosses $200", "tell me if TSLA goes below $150"

2. "pct_change" - Percentage change over a time period
   Examples: "alert if MSFT changes 5% in 1 day", "notify me if GOOGL moves 10% in a week"

3. "range_break" - Breaks out of recent range
   Examples: "alert if NVDA breaks above its 52-week high", "tell me if AMZN breaks below its 7-day low"

Time windows: "1h", "1d", "7d", "30d", "52w"

Directions: "above", "below"

Sides: "high", "low"

Always respond with a JSON object containing:
- symbol: The stock symbol (e.g., "AAPL")
- name: Alert name (user-friendly description)
- rule: Object with the parsed rule details
- channels: Object with notification preferences
- throttle_seconds: Number of seconds between notifications (default 300)

If you cannot parse the input or the symbol is not found, respond with an error message.

Example response format:
{
  "symbol": "AAPL",
  "name": "AAPL crosses above $200",
  "rule": {
    "type": "cross",
    "direction": "above",
    "price": 200
  },
  "channels": {
    "whatsapp": true,
    "telegram": true
  },
  "throttle_seconds": 300
}

Example error response:
{
  "error": "Could not find symbol XYZ in available symbols"
}`

    // Call AI to parse the input
    const result = await streamText({
      model: openai('gpt-4o-mini'),
      messages: [
        { role: 'system', content: systemPrompt },
        { role: 'user', content: userInput }
      ],
      temperature: 0.1,
    })

    // Get the complete response text
    const responseText = await result.text

    // Parse the AI response
    let parsedResponse
    try {
      parsedResponse = JSON.parse(responseText)
    } catch (parseError) {
      // If JSON parsing fails, try to extract JSON from the response
      const jsonMatch = responseText.match(/\{[\s\S]*\}/)
      if (jsonMatch) {
        parsedResponse = JSON.parse(jsonMatch[0])
      } else {
        return NextResponse.json({
          error: 'Could not parse AI response',
          rawResponse: responseText
        }, { status: 500 })
      }
    }

    // Validate the parsed response
    if (parsedResponse.error) {
      return NextResponse.json({ error: parsedResponse.error }, { status: 400 })
    }

    if (!parsedResponse.symbol || !parsedResponse.rule) {
      return NextResponse.json({
        error: 'Invalid alert configuration',
        parsedResponse
      }, { status: 400 })
    }

    // Find the symbol ID
    const { data: symbolData, error: symbolError } = await supabase
      .from('symbols')
      .select('id')
      .eq('ticker', parsedResponse.symbol.toUpperCase())
      .single()

    if (symbolError || !symbolData) {
      return NextResponse.json({
        error: `Symbol ${parsedResponse.symbol} not found in database`,
        availableSymbols: symbols?.map(s => s.ticker) || []
      }, { status: 404 })
    }

    // Prepare the alert configuration
    const alertConfig = {
      symbol_id: symbolData.id,
      name: parsedResponse.name || `${parsedResponse.symbol} Alert`,
      active: true,
      rule: parsedResponse.rule,
      channels: parsedResponse.channels || { whatsapp: true, telegram: true },
      throttle_seconds: parsedResponse.throttle_seconds || 300
    }

    return NextResponse.json({
      success: true,
      alertConfig,
      aiResponse: parsedResponse,
      rawResponse: responseText
    })

  } catch (error) {
    console.error('Error in AI alert parsing:', error)
    return NextResponse.json({
      error: 'Internal server error',
      details: error instanceof Error ? error.message : 'Unknown error'
    }, { status: 500 })
  }
}