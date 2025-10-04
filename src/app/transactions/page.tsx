"use client"

import { SignedIn, SignedOut, SignInButton, UserButton } from "@clerk/nextjs"
import Transactions from "@/components/transactions"
import { ThemeToggle } from "@/components/theme-toggle"
import { Button } from "@/components/ui/button"
import Link from "next/link"

export default function TransactionsPage() {
  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="border-b">
        <div className="container mx-auto px-4 py-4 flex items-center justify-between">
          <div className="flex items-center space-x-4">
            <h1 className="text-xl font-bold">Techsped Finance</h1>
            <nav className="hidden md:flex items-center space-x-6">
              <Link href="/dashboard" className="text-sm font-medium text-muted-foreground hover:text-foreground">
                Dashboard
              </Link>
              <Link href="/transactions" className="text-sm font-medium text-foreground">
                Transactions
              </Link>
              <Link href="/debts" className="text-sm font-medium text-muted-foreground hover:text-foreground">
                Debts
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
          <Transactions />
        </SignedIn>
        <SignedOut>
          <div className="flex items-center justify-center h-64">
            <div className="text-center">
              <h2 className="text-2xl font-bold mb-4">Sign In Required</h2>
              <p className="text-muted-foreground mb-6">
                Please sign in to manage your transactions
              </p>
              <SignInButton>
                <Button size="lg">Sign In</Button>
              </SignInButton>
            </div>
          </div>
        </SignedOut>
      </main>
    </div>
  )
}