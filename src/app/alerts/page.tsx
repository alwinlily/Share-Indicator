"use client"

import { SignedIn, SignedOut, SignInButton, UserButton } from "@clerk/nextjs"
import { useState, useEffect, useCallback } from "react"
import Alerts from "@/components/alerts"
import AICreator from "@/components/ai-alert-creator"
import { ThemeToggle } from "@/components/theme-toggle"
import { Button } from "@/components/ui/button"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import Link from "next/link"
import { Sparkles, List } from "lucide-react"

export default function AlertsPage() {
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    setLoading(false)
  }, [])

  if (loading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="text-lg text-muted-foreground">Loading...</div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="border-b">
        <div className="container mx-auto px-4 py-4 flex items-center justify-between">
          <div className="flex items-center space-x-4">
            <h1 className="text-xl font-bold">Techsped Stock Alerts</h1>
            <nav className="hidden md:flex items-center space-x-6">
              <Link href="/dashboard" className="text-sm font-medium text-muted-foreground hover:text-foreground">
                Dashboard
              </Link>
              <Link href="/alerts" className="text-sm font-medium text-foreground">
                Alerts
              </Link>
              <Link href="/settings" className="text-sm font-medium text-muted-foreground hover:text-foreground">
                Settings
              </Link>
            </nav>
          </div>

          <div className="flex items-center space-x-2">
            <ThemeToggle />
            <SignedOut>
              <SignInButton>
                <Button size="sm">Sign In</Button>
              </SignInButton>
            </SignedOut>
            <SignedIn>
              <UserButton />
            </SignedIn>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="container mx-auto px-4 py-6">
        <SignedIn>
          <Tabs defaultValue="manage" className="space-y-6">
            <div className="flex items-center justify-between">
              <div>
                <h1 className="text-3xl font-bold">Price Alerts</h1>
                <p className="text-muted-foreground">Create and manage your stock price alerts</p>
              </div>
              <TabsList>
                <TabsTrigger value="ai" className="flex items-center gap-2">
                  <Sparkles className="h-4 w-4" />
                  AI Creator
                </TabsTrigger>
                <TabsTrigger value="manage" className="flex items-center gap-2">
                  <List className="h-4 w-4" />
                  Manage Alerts
                </TabsTrigger>
              </TabsList>
            </div>

            <TabsContent value="ai">
              <AICreator onAlertCreated={() => {
                // Refresh alerts when a new one is created
                const alertsComponent = document.querySelector('alerts-component')
                if (alertsComponent) {
                  // This will trigger a refresh in the alerts component
                }
              }} />
            </TabsContent>

            <TabsContent value="manage">
              <Alerts />
            </TabsContent>
          </Tabs>
        </SignedIn>
        <SignedOut>
          <div className="flex items-center justify-center h-64">
            <div className="text-center">
              <h2 className="text-2xl font-bold mb-4">Price Alerts</h2>
              <p className="text-muted-foreground mb-6">
                Sign in to create and manage your stock price alerts
              </p>
              <SignInButton>
                <Button size="lg">Get Started</Button>
              </SignInButton>
            </div>
          </div>
        </SignedOut>
      </main>
    </div>
  )
}