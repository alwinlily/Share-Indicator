"use client"

import { useState, useEffect } from "react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Badge } from "@/components/ui/badge"
import { Alert, AlertDescription } from "@/components/ui/alert"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Switch } from "@/components/ui/switch"
import { Loader2, Sparkles, Send, MessageCircle, CheckCircle, AlertCircle } from "lucide-react"
import { AlertRule } from "@/lib/database.types"

interface ParsedAlert {
  symbol: string
  name: string
  rule: AlertRule
  channels: { whatsapp: boolean; telegram: boolean }
  throttle_seconds: number
}

interface Symbol {
  id: number
  ticker: string
  exchange: string
  name: string
}

interface AICreatorProps {
  onAlertCreated?: () => void
}

export default function AICreator({ onAlertCreated }: AICreatorProps) {
  const [userInput, setUserInput] = useState("")
  const [isLoading, setIsLoading] = useState(false)
  const [parsedAlert, setParsedAlert] = useState<ParsedAlert | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [availableSymbols, setAvailableSymbols] = useState<Symbol[]>([])
  const [isCreating, setIsCreating] = useState(false)

  useEffect(() => {
    // Fetch available symbols
    const fetchSymbols = async () => {
      try {
        const response = await fetch('/api/symbols')
        if (response.ok) {
          const data = await response.json()
          setAvailableSymbols(data.symbols || [])
        }
      } catch (error) {
        console.error('Error fetching symbols:', error)
      }
    }

    fetchSymbols()
  }, [])

  const handleParseInput = async () => {
    if (!userInput.trim()) return

    setIsLoading(true)
    setError(null)
    setParsedAlert(null)

    try {
      const response = await fetch('/api/ai-parse-alert', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ userInput })
      })

      const result = await response.json()

      if (!response.ok) {
        setError(result.error || 'Failed to parse input')
        return
      }

      if (result.success) {
        setParsedAlert(result.alertConfig)
      } else {
        setError(result.error || 'Failed to parse alert')
      }
    } catch (error) {
      setError('Network error. Please try again.')
      console.error('Error parsing alert:', error)
    } finally {
      setIsLoading(false)
    }
  }

  const handleCreateAlert = async () => {
    if (!parsedAlert) return

    setIsCreating(true)

    try {
      const response = await fetch('/api/alerts', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(parsedAlert)
      })

      if (response.ok) {
        setUserInput("")
        setParsedAlert(null)
        onAlertCreated?.()
      } else {
        const error = await response.json()
        setError(error.error || 'Failed to create alert')
      }
    } catch (error) {
      setError('Network error. Please try again.')
      console.error('Error creating alert:', error)
    } finally {
      setIsCreating(false)
    }
  }

  const formatRuleDescription = (rule: AlertRule) => {
    switch (rule.type) {
      case 'cross':
        return `Price crosses ${rule.direction} $${rule.price}`
      case 'pct_change':
        return `${rule.threshold}% change in ${rule.window}`
      case 'range_break':
        return `Breaks ${rule.side} of ${rule.window} range`
      default:
        return 'Unknown rule type'
    }
  }

  const exampleInputs = [
    "Alert me when AAPL crosses $200",
    "Tell me if TSLA goes below $150",
    "Notify me if MSFT changes 5% in 1 day",
    "Alert when GOOGL breaks above its 52-week high",
    "Tell me if NVDA drops 10% this week"
  ]

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Sparkles className="h-5 w-5 text-primary" />
            AI Alert Creator
          </CardTitle>
          <CardDescription>
            Describe your alert in plain English and AI will create it for you
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="alert-input">What alert would you like to create?</Label>
            <Input
              id="alert-input"
              placeholder="e.g., Alert me when AAPL crosses $200"
              value={userInput}
              onChange={(e) => setUserInput(e.target.value)}
              onKeyPress={(e) => e.key === 'Enter' && !isLoading && handleParseInput()}
            />
          </div>

          <div className="flex gap-2">
            <Button
              onClick={handleParseInput}
              disabled={!userInput.trim() || isLoading}
              className="flex-1"
            >
              {isLoading ? (
                <>
                  <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                  Parsing...
                </>
              ) : (
                <>
                  <Sparkles className="h-4 w-4 mr-2" />
                  Parse Alert
                </>
              )}
            </Button>
          </div>

          {error && (
            <Alert variant="destructive">
              <AlertCircle className="h-4 w-4" />
              <AlertDescription>{error}</AlertDescription>
            </Alert>
          )}

          {/* Example Inputs */}
          <div className="space-y-2">
            <Label className="text-sm text-muted-foreground">Try these examples:</Label>
            <div className="flex flex-wrap gap-2">
              {exampleInputs.map((example, index) => (
                <Badge
                  key={index}
                  variant="secondary"
                  className="cursor-pointer hover:bg-primary hover:text-primary-foreground"
                  onClick={() => setUserInput(example)}
                >
                  {example}
                </Badge>
              ))}
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Parsed Result */}
      {parsedAlert && (
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <CheckCircle className="h-5 w-5 text-green-600" />
              Alert Parsed Successfully
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label className="text-sm text-muted-foreground">Symbol</Label>
                <p className="font-medium">{parsedAlert.symbol}</p>
              </div>
              <div>
                <Label className="text-sm text-muted-foreground">Alert Name</Label>
                <p className="font-medium">{parsedAlert.name}</p>
              </div>
            </div>

            <div>
              <Label className="text-sm text-muted-foreground">Rule</Label>
              <p className="font-medium">{formatRuleDescription(parsedAlert.rule)}</p>
            </div>

            <div>
              <Label className="text-sm text-muted-foreground">Notification Channels</Label>
              <div className="flex gap-4 mt-2">
                <div className="flex items-center gap-2">
                  <MessageCircle className="h-4 w-4 text-green-600" />
                  <span className={parsedAlert.channels.whatsapp ? 'text-green-600' : 'text-muted-foreground'}>
                    WhatsApp {parsedAlert.channels.whatsapp ? '✓' : '✗'}
                  </span>
                </div>
                <div className="flex items-center gap-2">
                  <Send className="h-4 w-4 text-blue-600" />
                  <span className={parsedAlert.channels.telegram ? 'text-blue-600' : 'text-muted-foreground'}>
                    Telegram {parsedAlert.channels.telegram ? '✓' : '✗'}
                  </span>
                </div>
              </div>
            </div>

            <div>
              <Label className="text-sm text-muted-foreground">Throttle</Label>
              <p className="font-medium">{parsedAlert.throttle_seconds} seconds between notifications</p>
            </div>

            <Button onClick={handleCreateAlert} disabled={isCreating} className="w-full">
              {isCreating ? (
                <>
                  <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                  Creating Alert...
                </>
              ) : (
                'Create Alert'
              )}
            </Button>
          </CardContent>
        </Card>
      )}
    </div>
  )
}