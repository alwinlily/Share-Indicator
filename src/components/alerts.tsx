"use client"

import { useState, useEffect, useCallback } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Switch } from "@/components/ui/switch"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Plus, Search, Bell, BellOff, Settings, AlertTriangle } from "lucide-react"
import { AlertRule, Alert } from "@/lib/database.types"

type AlertRuleType = 'cross' | 'pct_change' | 'range_break'

interface Symbol {
  id: number
  ticker: string
  exchange: string
  name: string
}

interface AlertWithSymbol extends Alert {
  symbol_ticker: string
  symbol_exchange: string
  rule: AlertRule
}

export default function Alerts() {
  const [alerts, setAlerts] = useState<AlertWithSymbol[]>([])
  const [symbols, setSymbols] = useState<Symbol[]>([])
  const [loading, setLoading] = useState(true)
  const [searchTerm, setSearchTerm] = useState("")
  const [isCreateDialogOpen, setIsCreateDialogOpen] = useState(false)
  const [newAlert, setNewAlert] = useState({
    name: "",
    symbol_id: "",
    active: true,
    rule: {
      type: "cross" as AlertRuleType,
      direction: "above" as "above" | "below",
      price: 0,
      threshold: 0,
      window: "1d" as "1h" | "1d" | "7d" | "30d" | "52w",
      side: "high" as "high" | "low"
    },
    channels: { whatsapp: false, telegram: false },
    throttle_seconds: 300
  })

  const fetchAlerts = useCallback(async () => {
    try {
      const response = await fetch('/api/alerts')
      if (response.ok) {
        const data = await response.json()
        setAlerts(data.alerts || [])
      }
    } catch (error) {
      console.error('Error fetching alerts:', error)
    }
  }, [])

  const fetchSymbols = useCallback(async () => {
    try {
      const response = await fetch('/api/symbols')
      if (response.ok) {
        const data = await response.json()
        setSymbols(data.symbols || [])
      }
    } catch (error) {
      console.error('Error fetching symbols:', error)
    }
  }, [])

  useEffect(() => {
    const loadData = async () => {
      await Promise.all([fetchAlerts(), fetchSymbols()])
      setLoading(false)
    }
    loadData()
  }, [fetchAlerts, fetchSymbols])

  const handleCreateAlert = async () => {
    try {
      const response = await fetch('/api/alerts', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(newAlert)
      })

      if (response.ok) {
        await fetchAlerts()
        setIsCreateDialogOpen(false)
        resetNewAlert()
      } else {
        const error = await response.json()
        console.error('Error creating alert:', error)
      }
    } catch (error) {
      console.error('Error creating alert:', error)
    }
  }

  const resetNewAlert = () => {
    setNewAlert({
      name: "",
      symbol_id: "",
      active: true,
      rule: {
        type: "cross",
        direction: "above",
        price: 0,
        threshold: 0,
        window: "1d",
        side: "high"
      },
      channels: { whatsapp: false, telegram: false },
      throttle_seconds: 300
    })
  }

  const filteredAlerts = alerts.filter(alert =>
    alert.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    alert.symbol_ticker.toLowerCase().includes(searchTerm.toLowerCase())
  )

  const formatRuleDescription = (rule: AlertRule) => {
    switch (rule.type) {
      case 'cross':
        return `Price crosses ${rule.direction} ${rule.price}`
      case 'pct_change':
        return `${rule.threshold}% change in ${rule.window}`
      case 'range_break':
        return `Breaks ${rule.side} of ${rule.window} range`
      default:
        return 'Unknown rule type'
    }
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="text-lg text-muted-foreground">Loading alerts...</div>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold">Price Alerts</h1>
          <p className="text-muted-foreground">
            {alerts.filter(a => a.active).length} active alerts • {alerts.length} total
          </p>
        </div>
        <Dialog open={isCreateDialogOpen} onOpenChange={setIsCreateDialogOpen}>
          <DialogTrigger asChild>
            <Button>
              <Plus className="h-4 w-4 mr-2" />
              Create Alert
            </Button>
          </DialogTrigger>
          <DialogContent className="sm:max-w-[600px]">
            <DialogHeader>
              <DialogTitle>Create New Alert</DialogTitle>
              <DialogDescription>
                Set up a price alert for any stock
              </DialogDescription>
            </DialogHeader>
            <div className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="alert-name">Alert Name</Label>
                <Input
                  id="alert-name"
                  placeholder="My Alert"
                  value={newAlert.name}
                  onChange={(e) => setNewAlert({ ...newAlert, name: e.target.value })}
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="symbol-select">Symbol</Label>
                <Select value={newAlert.symbol_id} onValueChange={(value) => setNewAlert({ ...newAlert, symbol_id: value })}>
                  <SelectTrigger>
                    <SelectValue placeholder="Select a symbol" />
                  </SelectTrigger>
                  <SelectContent>
                    {symbols.map((symbol) => (
                      <SelectItem key={symbol.id} value={symbol.id.toString()}>
                        {symbol.ticker}:{symbol.exchange} - {symbol.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <Tabs value={newAlert.rule.type} onValueChange={(value) => setNewAlert({
                ...newAlert,
                rule: { ...newAlert.rule, type: value as AlertRuleType }
              })}>
                <TabsList className="grid w-full grid-cols-3">
                  <TabsTrigger value="cross">Price Cross</TabsTrigger>
                  <TabsTrigger value="pct_change">% Change</TabsTrigger>
                  <TabsTrigger value="range_break">Range Break</TabsTrigger>
                </TabsList>

                <TabsContent value="cross" className="space-y-4">
                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <Label>Direction</Label>
                      <Select value={newAlert.rule.direction} onValueChange={(value) => setNewAlert({
                        ...newAlert,
                        rule: { ...newAlert.rule, direction: value as "above" | "below" }
                      })}>
                        <SelectTrigger>
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="above">Above</SelectItem>
                          <SelectItem value="below">Below</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                    <div className="space-y-2">
                      <Label>Price Level</Label>
                      <Input
                        type="number"
                        step="0.01"
                        value={newAlert.rule.price}
                        onChange={(e) => setNewAlert({
                          ...newAlert,
                          rule: { ...newAlert.rule, price: parseFloat(e.target.value) || 0 }
                        })}
                      />
                    </div>
                  </div>
                </TabsContent>

                <TabsContent value="pct_change" className="space-y-4">
                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <Label>Threshold (%)</Label>
                      <Input
                        type="number"
                        step="0.1"
                        value={newAlert.rule.threshold}
                        onChange={(e) => setNewAlert({
                          ...newAlert,
                          rule: { ...newAlert.rule, threshold: parseFloat(e.target.value) || 0 }
                        })}
                      />
                    </div>
                    <div className="space-y-2">
                      <Label>Time Window</Label>
                      <Select value={newAlert.rule.window} onValueChange={(value) => setNewAlert({
                        ...newAlert,
                        rule: { ...newAlert.rule, window: value as "1h" | "1d" | "7d" | "30d" | "52w" }
                      })}>
                        <SelectTrigger>
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="1h">1 Hour</SelectItem>
                          <SelectItem value="1d">1 Day</SelectItem>
                          <SelectItem value="7d">7 Days</SelectItem>
                          <SelectItem value="30d">30 Days</SelectItem>
                          <SelectItem value="52w">52 Weeks</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                  </div>
                </TabsContent>

                <TabsContent value="range_break" className="space-y-4">
                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <Label>Range Side</Label>
                      <Select value={newAlert.rule.side} onValueChange={(value) => setNewAlert({
                        ...newAlert,
                        rule: { ...newAlert.rule, side: value as "high" | "low" }
                      })}>
                        <SelectTrigger>
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="high">High</SelectItem>
                          <SelectItem value="low">Low</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                    <div className="space-y-2">
                      <Label>Time Window</Label>
                      <Select value={newAlert.rule.window} onValueChange={(value) => setNewAlert({
                        ...newAlert,
                        rule: { ...newAlert.rule, window: value as "1h" | "1d" | "7d" | "30d" | "52w" }
                      })}>
                        <SelectTrigger>
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="7d">7 Days</SelectItem>
                          <SelectItem value="30d">30 Days</SelectItem>
                          <SelectItem value="52w">52 Weeks</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                  </div>
                </TabsContent>
              </Tabs>

              <div className="space-y-4">
                <Label>Notification Channels</Label>
                <div className="grid grid-cols-2 gap-4">
                  <div className="flex items-center space-x-2">
                    <Switch
                      id="whatsapp"
                      checked={newAlert.channels.whatsapp}
                      onCheckedChange={(checked) => setNewAlert({
                        ...newAlert,
                        channels: { ...newAlert.channels, whatsapp: checked }
                      })}
                    />
                    <Label htmlFor="whatsapp">WhatsApp</Label>
                  </div>
                  <div className="flex items-center space-x-2">
                    <Switch
                      id="telegram"
                      checked={newAlert.channels.telegram}
                      onCheckedChange={(checked) => setNewAlert({
                        ...newAlert,
                        channels: { ...newAlert.channels, telegram: checked }
                      })}
                    />
                    <Label htmlFor="telegram">Telegram</Label>
                  </div>
                </div>
              </div>

              <div className="space-y-2">
                <Label htmlFor="throttle">Throttle (seconds)</Label>
                <Input
                  id="throttle"
                  type="number"
                  value={newAlert.throttle_seconds}
                  onChange={(e) => setNewAlert({
                    ...newAlert,
                    throttle_seconds: parseInt(e.target.value) || 300
                  })}
                />
              </div>
            </div>
            <DialogFooter>
              <Button onClick={handleCreateAlert}>Create Alert</Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </div>

      {/* Search and Filters */}
      <div className="flex items-center space-x-4">
        <div className="relative flex-1 max-w-sm">
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input
            placeholder="Search alerts..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="pl-10"
          />
        </div>
      </div>

      {/* Alerts List */}
      <div className="space-y-4">
        {filteredAlerts.length === 0 ? (
          <Card>
            <CardContent className="text-center py-8">
              <BellOff className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
              <h3 className="text-lg font-semibold mb-2">No alerts found</h3>
              <p className="text-muted-foreground mb-4">
                {searchTerm ? 'Try adjusting your search terms' : 'Create your first alert to get started'}
              </p>
              {!searchTerm && (
                <Button onClick={() => setIsCreateDialogOpen(true)}>
                  <Plus className="h-4 w-4 mr-2" />
                  Create Alert
                </Button>
              )}
            </CardContent>
          </Card>
        ) : (
          filteredAlerts.map((alert) => (
            <Card key={alert.id}>
              <CardContent className="p-6">
                <div className="flex items-center justify-between">
                  <div className="space-y-2">
                    <div className="flex items-center space-x-2">
                      <h3 className="font-semibold">{alert.name}</h3>
                      <Badge variant={alert.active ? "default" : "secondary"}>
                        {alert.active ? "Active" : "Inactive"}
                      </Badge>
                    </div>
                    <p className="text-sm text-muted-foreground">
                      {alert.symbol_ticker}:{alert.symbol_exchange} • {formatRuleDescription(alert.rule)}
                    </p>
                    <div className="flex items-center space-x-4 text-xs text-muted-foreground">
                      <span>Channels: {Object.entries(alert.channels).filter(([_, v]) => v).map(([k]) => k).join(', ') || 'None'}</span>
                      <span>Throttle: {alert.throttle_seconds}s</span>
                      {alert.last_fired_at && (
                        <span>Last fired: {new Date(alert.last_fired_at).toLocaleDateString()}</span>
                      )}
                    </div>
                  </div>
                  <div className="flex items-center space-x-2">
                    <Button variant="outline" size="sm">
                      <Settings className="h-4 w-4" />
                    </Button>
                  </div>
                </div>
              </CardContent>
            </Card>
          ))
        )}
      </div>
    </div>
  )
}