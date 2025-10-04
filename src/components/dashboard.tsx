"use client"

import { useState, useEffect, useCallback } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Plus, Search, TrendingUp, TrendingDown, Bell, Clock, Star } from "lucide-react"
import Link from "next/link"

interface Watchlist {
  id: string
  name: string
  description?: string
  item_count: number
  created_at: string
}

interface TickerCard {
  symbol_id: number
  symbol: string
  exchange: string
  name: string
  current_price: number
  open_price: number
  high_price: number
  low_price: number
  change_percent: number
  volume: number
  updated_at: string
}

interface Alert {
  id: string
  name: string
  symbol: string
  active: boolean
  last_fired_at?: string
  created_at: string
}

export default function Dashboard() {
  const [watchlists, setWatchlists] = useState<Watchlist[]>([])
  const [tickers, setTickers] = useState<TickerCard[]>([])
  const [alerts, setAlerts] = useState<Alert[]>([])
  const [loading, setLoading] = useState(true)
  const [lastUpdate, setLastUpdate] = useState<string>('')

  const fetchDashboardData = useCallback(async () => {
    try {
      setLoading(true)

      // Fetch watchlists
      const watchlistsResponse = await fetch('/api/watchlists')
      if (watchlistsResponse.ok) {
        const watchlistsData = await watchlistsResponse.json()
        setWatchlists(watchlistsData.watchlists || [])
      }

      // Fetch tickers from all watchlists
      const tickersResponse = await fetch('/api/dashboard/tickers')
      if (tickersResponse.ok) {
        const tickersData = await tickersResponse.json()
        setTickers(tickersData.tickers || [])
        setLastUpdate(tickersData.last_update || '')
      }

      // Fetch recent alerts
      const alertsResponse = await fetch('/api/alerts')
      if (alertsResponse.ok) {
        const alertsData = await alertsResponse.json()
        setAlerts(alertsData.alerts || [])
      }
    } catch (error) {
      console.error('Error fetching dashboard data:', error)
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    fetchDashboardData()
  }, [fetchDashboardData])

  const formatCurrency = (price: number, currency = 'USD') => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: currency,
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    }).format(price)
  }

  const formatPercent = (percent: number) => {
    return `${percent >= 0 ? '+' : ''}${percent.toFixed(2)}%`
  }

  const formatTime = (timestamp: string) => {
    return new Date(timestamp).toLocaleTimeString('en-US', {
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit'
    })
  }

  const activeAlerts = alerts.filter(alert => alert.active).length
  const totalGain = tickers.filter(t => t.change_percent > 0).length
  const totalLoss = tickers.filter(t => t.change_percent < 0).length

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="text-lg text-muted-foreground">Loading dashboard...</div>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold">Stock Dashboard</h1>
          <p className="text-muted-foreground">
            {watchlists.length} watchlists • {tickers.length} tickers • {activeAlerts} active alerts
            {lastUpdate && ` • Last update: ${formatTime(lastUpdate)}`}
          </p>
        </div>
        <div className="flex items-center gap-2">
          <Button onClick={fetchDashboardData} variant="outline" size="sm">
            <Search className="h-4 w-4 mr-2" />
            Refresh
          </Button>
          <Link href="/alerts">
            <Button size="sm">
              <Bell className="h-4 w-4 mr-2" />
              Create Alert
            </Button>
          </Link>
        </div>
      </div>

      {/* Summary Cards */}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Watchlists</CardTitle>
            <Star className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{watchlists.length}</div>
            <p className="text-xs text-muted-foreground">
              {tickers.length} total symbols
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Active Alerts</CardTitle>
            <Bell className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{activeAlerts}</div>
            <p className="text-xs text-muted-foreground">
              {alerts.length - activeAlerts} inactive
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Gainers</CardTitle>
            <TrendingUp className="h-4 w-4 text-green-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-green-600">{totalGain}</div>
            <p className="text-xs text-muted-foreground">
              {totalLoss} losers
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Last Update</CardTitle>
            <Clock className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {lastUpdate ? formatTime(lastUpdate) : 'Never'}
            </div>
            <p className="text-xs text-muted-foreground">
              Prices updated
            </p>
          </CardContent>
        </Card>
      </div>

      {/* Watchlists */}
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <div>
              <CardTitle>Your Watchlists</CardTitle>
              <CardDescription>
                Manage your stock watchlists and create new ones
              </CardDescription>
            </div>
            <Link href="/watchlists">
              <Button>
                <Plus className="h-4 w-4 mr-2" />
                New Watchlist
              </Button>
            </Link>
          </div>
        </CardHeader>
        <CardContent>
          {watchlists.length === 0 ? (
            <div className="text-center py-8">
              <Star className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
              <h3 className="text-lg font-semibold mb-2">No watchlists yet</h3>
              <p className="text-muted-foreground mb-4">
                Create your first watchlist to start tracking stocks
              </p>
              <Link href="/watchlists">
                <Button>
                  <Plus className="h-4 w-4 mr-2" />
                  Create Watchlist
                </Button>
              </Link>
            </div>
          ) : (
            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
              {watchlists.map((watchlist) => (
                <div key={watchlist.id} className="border rounded-lg p-4 hover:bg-muted/50 transition-colors">
                  <div className="flex items-center justify-between mb-2">
                    <h3 className="font-semibold">{watchlist.name}</h3>
                    <Badge variant="secondary">{watchlist.item_count} items</Badge>
                  </div>
                  {watchlist.description && (
                    <p className="text-sm text-muted-foreground mb-2">{watchlist.description}</p>
                  )}
                  <div className="text-xs text-muted-foreground">
                    Created {new Date(watchlist.created_at).toLocaleDateString()}
                  </div>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>

      {/* Ticker Grid */}
      <Card>
        <CardHeader>
          <CardTitle>All Tickers</CardTitle>
          <CardDescription>
            Real-time prices from all your watchlists
          </CardDescription>
        </CardHeader>
        <CardContent>
          {tickers.length === 0 ? (
            <div className="text-center py-8">
              <TrendingUp className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
              <h3 className="text-lg font-semibold mb-2">No tickers found</h3>
              <p className="text-muted-foreground mb-4">
                Add stocks to your watchlists to see them here
              </p>
              <Link href="/watchlists">
                <Button>
                  <Plus className="h-4 w-4 mr-2" />
                  Add Stocks
                </Button>
              </Link>
            </div>
          ) : (
            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
              {tickers.map((ticker) => (
                <div key={ticker.symbol_id} className="border rounded-lg p-4 hover:bg-muted/50 transition-colors">
                  <div className="flex items-center justify-between mb-2">
                    <div>
                      <h3 className="font-bold">{ticker.symbol}</h3>
                      <p className="text-xs text-muted-foreground">{ticker.exchange}</p>
                    </div>
                    <Badge
                      variant={ticker.change_percent >= 0 ? "default" : "destructive"}
                      className={ticker.change_percent >= 0 ? "bg-green-100 text-green-800 hover:bg-green-200" : ""}
                    >
                      {ticker.change_percent >= 0 ? (
                        <TrendingUp className="h-3 w-3 mr-1" />
                      ) : (
                        <TrendingDown className="h-3 w-3 mr-1" />
                      )}
                      {formatPercent(ticker.change_percent)}
                    </Badge>
                  </div>

                  <div className="space-y-1">
                    <div className="text-lg font-bold">
                      {formatCurrency(ticker.current_price)}
                    </div>
                    <div className="text-xs text-muted-foreground">
                      {ticker.name}
                    </div>
                    <div className="text-xs text-muted-foreground">
                      H: {formatCurrency(ticker.high_price)} L: {formatCurrency(ticker.low_price)}
                    </div>
                    <div className="text-xs text-muted-foreground">
                      Vol: {ticker.volume.toLocaleString()}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>

      {/* Recent Alerts */}
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <div>
              <CardTitle>Recent Alerts</CardTitle>
              <CardDescription>
                Your latest price alerts and notifications
              </CardDescription>
            </div>
            <Link href="/alerts">
              <Button variant="outline">View All</Button>
            </Link>
          </div>
        </CardHeader>
        <CardContent>
          {alerts.length === 0 ? (
            <div className="text-center py-8">
              <Bell className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
              <h3 className="text-lg font-semibold mb-2">No alerts created</h3>
              <p className="text-muted-foreground mb-4">
                Create price alerts to get notified when stocks hit your targets
              </p>
              <Link href="/alerts">
                <Button>
                  <Plus className="h-4 w-4 mr-2" />
                  Create Alert
                </Button>
              </Link>
            </div>
          ) : (
            <div className="space-y-3">
              {alerts.slice(0, 5).map((alert) => (
                <div key={alert.id} className="flex items-center justify-between p-3 border rounded-lg">
                  <div>
                    <h4 className="font-medium">{alert.name}</h4>
                    <p className="text-sm text-muted-foreground">{alert.symbol}</p>
                  </div>
                  <div className="flex items-center gap-2">
                    <Badge variant={alert.active ? "default" : "secondary"}>
                      {alert.active ? "Active" : "Inactive"}
                    </Badge>
                    {alert.last_fired_at && (
                      <span className="text-xs text-muted-foreground">
                        {new Date(alert.last_fired_at).toLocaleDateString()}
                      </span>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  )
}