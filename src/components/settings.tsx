"use client"

import { useState, useEffect, useCallback } from "react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Badge } from "@/components/ui/badge"
import { Plus, Send, MessageCircle, Settings as SettingsIcon, TestTube, Check, AlertTriangle } from "lucide-react"
import { WhatsAppConfig, TelegramConfig } from "@/lib/database.types"

interface Channel {
  id: string
  user_id: string
  type: 'whatsapp' | 'telegram'
  config: WhatsAppConfig | TelegramConfig
  verified: boolean
  created_at: string
}

interface Integration {
  id: string
  user_id: string
  provider: string
  config: Record<string, unknown>
  created_at: string
}

export default function Settings() {
  const [channels, setChannels] = useState<Channel[]>([])
  const [integrations, setIntegrations] = useState<Integration[]>([])
  const [loading, setLoading] = useState(true)
  const [testingChannel, setTestingChannel] = useState<string | null>(null)

  // Dialog states
  const [isWhatsAppDialogOpen, setIsWhatsAppDialogOpen] = useState(false)
  const [isTelegramDialogOpen, setIsTelegramDialogOpen] = useState(false)

  // Form states
  const [whatsappForm, setWhatsappForm] = useState<WhatsAppConfig>({
    waha_url: '',
    token: '',
    phone: ''
  })

  const [telegramForm, setTelegramForm] = useState<TelegramConfig>({
    bot_token: '',
    chat_id: ''
  })

  const fetchChannels = useCallback(async () => {
    try {
      const response = await fetch('/api/channels')
      if (response.ok) {
        const data = await response.json()
        setChannels(data.channels || [])
      }
    } catch (error) {
      console.error('Error fetching channels:', error)
    }
  }, [])

  const fetchIntegrations = useCallback(async () => {
    try {
      const response = await fetch('/api/integrations')
      if (response.ok) {
        const data = await response.json()
        setIntegrations(data.integrations || [])
      }
    } catch (error) {
      console.error('Error fetching integrations:', error)
    }
  }, [])

  useEffect(() => {
    const loadData = async () => {
      await Promise.all([fetchChannels(), fetchIntegrations()])
      setLoading(false)
    }
    loadData()
  }, [fetchChannels, fetchIntegrations])

  const handleCreateWhatsApp = async () => {
    try {
      const response = await fetch('/api/channels', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          type: 'whatsapp',
          config: whatsappForm
        })
      })

      if (response.ok) {
        await fetchChannels()
        setIsWhatsAppDialogOpen(false)
        resetWhatsAppForm()
      }
    } catch (error) {
      console.error('Error creating WhatsApp channel:', error)
    }
  }

  const handleCreateTelegram = async () => {
    try {
      const response = await fetch('/api/channels', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          type: 'telegram',
          config: telegramForm
        })
      })

      if (response.ok) {
        await fetchChannels()
        setIsTelegramDialogOpen(false)
        resetTelegramForm()
      }
    } catch (error) {
      console.error('Error creating Telegram channel:', error)
    }
  }

  const testChannel = async (channelId: string) => {
    try {
      setTestingChannel(channelId)
      const response = await fetch(`/api/channels/${channelId}/test`, {
        method: 'POST'
      })

      if (response.ok) {
        // Test successful
        setTimeout(() => setTestingChannel(null), 2000)
      }
    } catch (error) {
      console.error('Error testing channel:', error)
      setTestingChannel(null)
    }
  }

  const resetWhatsAppForm = () => {
    setWhatsappForm({
      waha_url: '',
      token: '',
      phone: ''
    })
  }

  const resetTelegramForm = () => {
    setTelegramForm({
      bot_token: '',
      chat_id: ''
    })
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="text-lg text-muted-foreground">Loading settings...</div>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold">Settings</h1>
          <p className="text-muted-foreground">Manage your notification channels and integrations</p>
        </div>
      </div>

      <Tabs defaultValue="channels" className="space-y-4">
        <TabsList>
          <TabsTrigger value="channels" className="flex items-center gap-2">
            <Send className="h-4 w-4" />
            Notification Channels
          </TabsTrigger>
          <TabsTrigger value="integrations" className="flex items-center gap-2">
            <SettingsIcon className="h-4 w-4" />
            Integrations
          </TabsTrigger>
        </TabsList>

        {/* Channels Tab */}
        <TabsContent value="channels" className="space-y-4">
          <Card>
            <CardHeader>
              <div className="flex items-center justify-between">
                <div>
                  <CardTitle>Notification Channels</CardTitle>
                  <CardDescription>
                    Configure WhatsApp and Telegram to receive alert notifications
                  </CardDescription>
                </div>
                <div className="flex gap-2">
                  <Dialog open={isWhatsAppDialogOpen} onOpenChange={setIsWhatsAppDialogOpen}>
                    <DialogTrigger asChild>
                      <Button onClick={resetWhatsAppForm}>
                        <MessageCircle className="h-4 w-4 mr-2" />
                        Add WhatsApp
                      </Button>
                    </DialogTrigger>
                    <DialogContent className="max-w-md">
                      <DialogHeader>
                        <DialogTitle>Add WhatsApp Channel</DialogTitle>
                        <DialogDescription>
                          Connect WAHA to send WhatsApp notifications
                        </DialogDescription>
                      </DialogHeader>
                      <div className="space-y-4">
                        <div>
                          <Label htmlFor="waha_url">WAHA Base URL</Label>
                          <Input
                            id="waha_url"
                            placeholder="https://your-waha-instance.com"
                            value={whatsappForm.waha_url}
                            onChange={(e) => setWhatsappForm(prev => ({ ...prev, waha_url: e.target.value }))}
                          />
                        </div>
                        <div>
                          <Label htmlFor="waha_token">WAHA Token</Label>
                          <Input
                            id="waha_token"
                            type="password"
                            placeholder="your_waha_token"
                            value={whatsappForm.token}
                            onChange={(e) => setWhatsappForm(prev => ({ ...prev, token: e.target.value }))}
                          />
                        </div>
                        <div>
                          <Label htmlFor="whatsapp_phone">Phone Number</Label>
                          <Input
                            id="whatsapp_phone"
                            placeholder="+628123456789"
                            value={whatsappForm.phone}
                            onChange={(e) => setWhatsappForm(prev => ({ ...prev, phone: e.target.value }))}
                          />
                        </div>
                        <div className="flex justify-end space-x-2">
                          <Button type="button" variant="outline" onClick={() => setIsWhatsAppDialogOpen(false)}>
                            Cancel
                          </Button>
                          <Button onClick={handleCreateWhatsApp}>Add Channel</Button>
                        </div>
                      </div>
                    </DialogContent>
                  </Dialog>

                  <Dialog open={isTelegramDialogOpen} onOpenChange={setIsTelegramDialogOpen}>
                    <DialogTrigger asChild>
                      <Button onClick={resetTelegramForm}>
                        <Send className="h-4 w-4 mr-2" />
                        Add Telegram
                      </Button>
                    </DialogTrigger>
                    <DialogContent className="max-w-md">
                      <DialogHeader>
                        <DialogTitle>Add Telegram Channel</DialogTitle>
                        <DialogDescription>
                          Connect Telegram bot to send notifications
                        </DialogDescription>
                      </DialogHeader>
                      <div className="space-y-4">
                        <div>
                          <Label htmlFor="bot_token">Bot Token</Label>
                          <Input
                            id="bot_token"
                            type="password"
                            placeholder="123456789:ABCdefGHIjklMNOpqrsTUVwxyz"
                            value={telegramForm.bot_token}
                            onChange={(e) => setTelegramForm(prev => ({ ...prev, bot_token: e.target.value }))}
                          />
                        </div>
                        <div>
                          <Label htmlFor="chat_id">Chat ID</Label>
                          <Input
                            id="chat_id"
                            placeholder="123456789 or -100123456789"
                            value={telegramForm.chat_id}
                            onChange={(e) => setTelegramForm(prev => ({ ...prev, chat_id: e.target.value }))}
                          />
                        </div>
                        <div className="flex justify-end space-x-2">
                          <Button type="button" variant="outline" onClick={() => setIsTelegramDialogOpen(false)}>
                            Cancel
                          </Button>
                          <Button onClick={handleCreateTelegram}>Add Channel</Button>
                        </div>
                      </div>
                    </DialogContent>
                  </Dialog>
                </div>
              </div>
            </CardHeader>
            <CardContent>
              {channels.length === 0 ? (
                <div className="text-center py-8">
                  <Send className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
                  <h3 className="text-lg font-semibold mb-2">No notification channels</h3>
                  <p className="text-muted-foreground mb-4">
                    Add WhatsApp or Telegram to receive alert notifications
                  </p>
                </div>
              ) : (
                <div className="space-y-4">
                  {channels.map((channel) => (
                    <div key={channel.id} className="border rounded-lg p-4">
                      <div className="flex items-center justify-between">
                        <div className="space-y-2">
                          <div className="flex items-center gap-2">
                            {channel.type === 'whatsapp' ? (
                              <MessageCircle className="h-5 w-5 text-green-600" />
                            ) : (
                              <Send className="h-5 w-5 text-blue-600" />
                            )}
                            <h3 className="font-semibold capitalize">{channel.type}</h3>
                            <Badge variant={channel.verified ? "default" : "secondary"}>
                              {channel.verified ? "Verified" : "Not Verified"}
                            </Badge>
                          </div>
                          <div className="text-sm text-muted-foreground">
                            {channel.type === 'whatsapp' ? (
                              <span>Phone: {(channel.config as WhatsAppConfig).phone}</span>
                            ) : (
                              <span>Chat ID: {(channel.config as TelegramConfig).chat_id}</span>
                            )}
                          </div>
                          <div className="text-xs text-muted-foreground">
                            Added {new Date(channel.created_at).toLocaleDateString()}
                          </div>
                        </div>
                        <div className="flex items-center gap-2">
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => testChannel(channel.id)}
                            disabled={testingChannel === channel.id}
                          >
                            {testingChannel === channel.id ? (
                              <>
                                <TestTube className="h-4 w-4 mr-2 animate-spin" />
                                Testing...
                              </>
                            ) : (
                              <>
                                <TestTube className="h-4 w-4 mr-2" />
                                Test
                              </>
                            )}
                          </Button>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        {/* Integrations Tab */}
        <TabsContent value="integrations" className="space-y-4">
          <Card>
            <CardHeader>
              <div className="flex items-center justify-between">
                <div>
                  <CardTitle>Integrations</CardTitle>
                  <CardDescription>
                    Manage third-party service integrations
                  </CardDescription>
                </div>
              </div>
            </CardHeader>
            <CardContent>
              {integrations.length === 0 ? (
                <div className="text-center py-8">
                  <SettingsIcon className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
                  <h3 className="text-lg font-semibold mb-2">No integrations configured</h3>
                  <p className="text-muted-foreground">
                    Integrations will be added automatically when you use certain features
                  </p>
                </div>
              ) : (
                <div className="space-y-4">
                  {integrations.map((integration) => (
                    <div key={integration.id} className="border rounded-lg p-4">
                      <div className="flex items-center justify-between">
                        <div className="space-y-2">
                          <div className="flex items-center gap-2">
                            <h3 className="font-semibold">{integration.provider}</h3>
                            <Badge variant="secondary">Active</Badge>
                          </div>
                          <div className="text-xs text-muted-foreground">
                            Configured {new Date(integration.created_at).toLocaleDateString()}
                          </div>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  )
}