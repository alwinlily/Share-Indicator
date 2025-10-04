"use client"

import { useState, useEffect } from "react"
import { useUser } from "@clerk/nextjs"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { CheckCircle, Wallet, Settings, ArrowRight } from "lucide-react"

interface OnboardingData {
  full_name: string
  default_currency: string
  timezone: string
  default_wallet_name: string
  default_wallet_type: string
  opening_balance: string
}

export default function Onboarding({ onComplete }: { onComplete: () => void }) {
  const { user } = useUser()
  const [step, setStep] = useState(1)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState("")

  const [formData, setFormData] = useState<OnboardingData>({
    full_name: user?.fullName || user?.firstName + " " + user?.lastName || "",
    default_currency: "IDR",
    timezone: "Asia/Jakarta",
    default_wallet_name: "Cash",
    default_wallet_type: "cash",
    opening_balance: "0"
  })

  const timezones = [
    "Asia/Jakarta",
    "Asia/Bangkok",
    "Asia/Singapore",
    "Asia/Kuala_Lumpur",
    "Asia/Manila",
    "UTC"
  ]

  const currencies = [
    { value: "IDR", label: "Indonesian Rupiah (IDR)" },
    { value: "USD", label: "US Dollar (USD)" },
    { value: "EUR", label: "Euro (EUR)" },
    { value: "SGD", label: "Singapore Dollar (SGD)" },
    { value: "MYR", label: "Malaysian Ringgit (MYR)" }
  ]

  const handleSubmit = async () => {
    try {
      setLoading(true)
      setError("")

      // Update profile
      const profileResponse = await fetch('/api/profiles', {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          full_name: formData.full_name,
          default_currency: formData.default_currency,
          timezone: formData.timezone,
        }),
      })

      if (!profileResponse.ok) {
        throw new Error('Failed to update profile')
      }

      // Create default wallet
      const walletResponse = await fetch('/api/wallets', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          name: formData.default_wallet_name,
          type: formData.default_wallet_type,
          opening_balance: parseInt(formData.opening_balance) * 100,
          currency: formData.default_currency,
        }),
      })

      if (!walletResponse.ok) {
        throw new Error('Failed to create default wallet')
      }

      // Copy seed categories for the user
      const seedCategories = [
        { name: 'Makanan & Minuman', kind: 'expense', color: '#ef4444' },
        { name: 'Transportasi', kind: 'expense', color: '#f97316' },
        { name: 'Belanja', kind: 'expense', color: '#eab308' },
        { name: 'Tagihan', kind: 'expense', color: '#84cc16' },
        { name: 'Hiburan', kind: 'expense', color: '#06b6d4' },
        { name: 'Kesehatan', kind: 'expense', color: '#10b981' },
        { name: 'Pendidikan', kind: 'expense', color: '#3b82f6' },
        { name: 'Lainnya', kind: 'expense', color: '#8b5cf6' },
        { name: 'Gaji', kind: 'income', color: '#10b981' },
        { name: 'Bonus', kind: 'income', color: '#06b6d4' },
        { name: 'Investasi', kind: 'income', color: '#8b5cf6' },
        { name: 'Usaha', kind: 'income', color: '#f59e0b' },
      ]

      for (const category of seedCategories) {
        await fetch('/api/categories', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify(category),
        })
      }

      onComplete()
    } catch (error) {
      console.error('Onboarding error:', error)
      setError("Failed to complete setup. Please try again.")
    } finally {
      setLoading(false)
    }
  }

  const nextStep = () => {
    if (step < 3) {
      setStep(step + 1)
    } else {
      handleSubmit()
    }
  }

  const prevStep = () => {
    if (step > 1) {
      setStep(step - 1)
    }
  }

  const getStepIcon = (stepNumber: number) => {
    if (stepNumber < step) return <CheckCircle className="h-5 w-5 text-green-600" />
    if (stepNumber === step) return <div className="h-5 w-5 rounded-full bg-blue-600 text-white flex items-center justify-center text-xs font-bold">{stepNumber}</div>
    return <div className="h-5 w-5 rounded-full bg-gray-300 text-gray-600 flex items-center justify-center text-xs font-bold">{stepNumber}</div>
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-purple-50 flex items-center justify-center p-4">
      <div className="w-full max-w-2xl">
        {/* Progress */}
        <div className="mb-8">
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center space-x-4">
              {getStepIcon(1)}
              <div className={`flex-1 h-1 ${step >= 2 ? 'bg-blue-600' : 'bg-gray-300'}`} />
              {getStepIcon(2)}
              <div className={`flex-1 h-1 ${step >= 3 ? 'bg-blue-600' : 'bg-gray-300'}`} />
              {getStepIcon(3)}
            </div>
          </div>
          <div className="text-center text-sm text-muted-foreground">
            {step === 1 && "Welcome! Let's set up your profile"}
            {step === 2 && "Configure your preferences"}
            {step === 3 && "Create your first wallet"}
          </div>
        </div>

        {/* Content */}
        <Card>
          <CardHeader className="text-center">
            <CardTitle className="text-2xl">
              {step === 1 && "Welcome to Techsped Finance"}
              {step === 2 && "Your Preferences"}
              {step === 3 && "Setup Your Wallet"}
            </CardTitle>
            <CardDescription>
              {step === 1 && "Let's get started with some basic information about you"}
              {step === 2 && "Customize your experience with your preferred settings"}
              {step === 3 && "Create your first wallet to start tracking transactions"}
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-6">
            {error && (
              <div className="p-3 bg-red-50 border border-red-200 rounded-lg text-red-800 text-sm">
                {error}
              </div>
            )}

            {step === 1 && (
              <div className="space-y-4">
                <div>
                  <Label htmlFor="full_name">Full Name</Label>
                  <Input
                    id="full_name"
                    placeholder="Enter your full name"
                    value={formData.full_name}
                    onChange={(e) => setFormData(prev => ({ ...prev, full_name: e.target.value }))}
                  />
                </div>
              </div>
            )}

            {step === 2 && (
              <div className="space-y-4">
                <div>
                  <Label htmlFor="currency">Default Currency</Label>
                  <Select value={formData.default_currency} onValueChange={(value) => setFormData(prev => ({ ...prev, default_currency: value }))}>
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {currencies.map((currency) => (
                        <SelectItem key={currency.value} value={currency.value}>
                          {currency.label}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                <div>
                  <Label htmlFor="timezone">Timezone</Label>
                  <Select value={formData.timezone} onValueChange={(value) => setFormData(prev => ({ ...prev, timezone: value }))}>
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {timezones.map((timezone) => (
                        <SelectItem key={timezone} value={timezone}>
                          {timezone}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              </div>
            )}

            {step === 3 && (
              <div className="space-y-4">
                <div>
                  <Label htmlFor="wallet_name">Wallet Name</Label>
                  <Input
                    id="wallet_name"
                    placeholder="Cash, BCA, OVO, etc."
                    value={formData.default_wallet_name}
                    onChange={(e) => setFormData(prev => ({ ...prev, default_wallet_name: e.target.value }))}
                  />
                </div>

                <div>
                  <Label htmlFor="wallet_type">Wallet Type</Label>
                  <Select value={formData.default_wallet_type} onValueChange={(value) => setFormData(prev => ({ ...prev, default_wallet_type: value }))}>
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="cash">💵 Cash</SelectItem>
                      <SelectItem value="bank">🏦 Bank Account</SelectItem>
                      <SelectItem value="ewallet">📱 E-Wallet</SelectItem>
                      <SelectItem value="investment">📈 Investment</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <div>
                  <Label htmlFor="opening_balance">Opening Balance ({formData.default_currency})</Label>
                  <Input
                    id="opening_balance"
                    type="number"
                    placeholder="0"
                    value={formData.opening_balance}
                    onChange={(e) => setFormData(prev => ({ ...prev, opening_balance: e.target.value }))}
                  />
                </div>
              </div>
            )}

            {/* Navigation */}
            <div className="flex justify-between pt-4">
              <Button
                variant="outline"
                onClick={prevStep}
                disabled={step === 1}
              >
                Previous
              </Button>
              <Button
                onClick={nextStep}
                disabled={loading || (step === 1 && !formData.full_name.trim())}
              >
                {loading ? (
                  "Setting up..."
                ) : step === 3 ? (
                  <>
                    Complete Setup
                    <ArrowRight className="h-4 w-4 ml-2" />
                  </>
                ) : (
                  <>
                    Next
                    <ArrowRight className="h-4 w-4 ml-2" />
                  </>
                )}
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}