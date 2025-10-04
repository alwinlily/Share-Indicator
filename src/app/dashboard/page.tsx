"use client"

import { SignedIn, SignedOut, SignInButton, UserButton } from "@clerk/nextjs"
import { useState, useEffect, useCallback } from "react"
import Dashboard from "@/components/dashboard"
import Onboarding from "@/components/onboarding"
import { ThemeToggle } from "@/components/theme-toggle"
import { Button } from "@/components/ui/button"
import Link from "next/link"

export default function DashboardPage() {
  const [needsOnboarding, setNeedsOnboarding] = useState(false)
  const [loading, setLoading] = useState(true)

  const checkOnboardingStatus = useCallback(async () => {
    try {
      const response = await fetch('/api/profiles')
      if (response.ok) {
        await response.json()
        // Check if user has any watchlists - if not, they need onboarding
        const watchlistsResponse = await fetch('/api/watchlists')
        if (watchlistsResponse.ok) {
          const watchlistsData = await watchlistsResponse.json()
          setNeedsOnboarding(!watchlistsData.watchlists || watchlistsData.watchlists.length === 0)
        }
      }
    } catch (error) {
      console.error('Error checking onboarding status:', error)
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    checkOnboardingStatus()
  }, [checkOnboardingStatus])

  const handleOnboardingComplete = () => {
    setNeedsOnboarding(false)
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="text-lg text-muted-foreground">Loading...</div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-background">
      {needsOnboarding ? (
        <Onboarding onComplete={handleOnboardingComplete} />
      ) : (
        <>
          {/* Header */}
          <header className="border-b">
            <div className="container mx-auto px-4 py-4 flex items-center justify-between">
              <div className="flex items-center space-x-4">
                <h1 className="text-xl font-bold">Techsped Stock Alerts</h1>
                <nav className="hidden md:flex items-center space-x-6">
                  <Link href="/dashboard" className="text-sm font-medium text-foreground">
                    Dashboard
                  </Link>
                  <Link href="/alerts" className="text-sm font-medium text-muted-foreground hover:text-foreground">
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
              <Dashboard />
            </SignedIn>
            <SignedOut>
              <div className="flex items-center justify-center h-64">
                <div className="text-center">
                  <h2 className="text-2xl font-bold mb-4">Welcome to Techsped Stock Alerts</h2>
                  <p className="text-muted-foreground mb-6">
                    Sign in to create watchlists, set price alerts, and track your favorite stocks
                  </p>
                  <SignInButton>
                    <Button size="lg">Get Started</Button>
                  </SignInButton>
                </div>
              </div>
            </SignedOut>
          </main>
        </>
      )}
    </div>
  )
}