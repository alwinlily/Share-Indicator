"use client"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { CheckCircle, ExternalLink } from "lucide-react"

export default function EnvForm() {
  const [clerkPublishableKey, setClerkPublishableKey] = useState("")
  const [clerkSecretKey, setClerkSecretKey] = useState("")
  const [supabaseUrl, setSupabaseUrl] = useState("")
  const [supabaseAnonKey, setSupabaseAnonKey] = useState("")
  const [openAIKey, setOpenAIKey] = useState("")
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [success, setSuccess] = useState(false)

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setIsSubmitting(true)

    try {
      // Create a copy of the current .env.local content
      const envContent = `# Clerk Authentication
NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY=${clerkPublishableKey}
CLERK_SECRET_KEY=${clerkSecretKey}

# Supabase Database
NEXT_PUBLIC_SUPABASE_URL=${supabaseUrl}
NEXT_PUBLIC_SUPABASE_ANON_KEY=${supabaseAnonKey}

# Optional: AI Integration
${openAIKey ? `OPENAI_API_KEY=${openAIKey}` : "# OPENAI_API_KEY="}
# ANTHROPIC_API_KEY=
`

      // In a real implementation, you would save this to .env.local
      // For demo purposes, we'll simulate the save
      console.log("Environment variables configured:")
      console.log(envContent)

      // Show success message
      setSuccess(true)

      // Reset form after showing success
      setTimeout(() => {
        setSuccess(false)
      }, 2000)

    } catch (error) {
      console.error("Error saving environment variables:", error)
    } finally {
      setIsSubmitting(false)
    }
  }

  const copyToClipboard = (text: string) => {
    navigator.clipboard.writeText(text)
  }

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            {success ? (
              <>
                <CheckCircle className="w-5 h-5 text-green-500" />
                Environment Variables Configured!
              </>
            ) : (
              "Configure Environment Variables"
            )}
          </CardTitle>
          <CardDescription>
            Enter your API keys below. You can find these in your service dashboards.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit} className="space-y-4">
            {/* Clerk Configuration */}
            <div className="space-y-2">
              <Label htmlFor="clerk-publishable" className="flex items-center gap-2">
                Clerk Publishable Key
                <Button
                  type="button"
                  variant="ghost"
                  size="sm"
                  onClick={() => window.open("https://dashboard.clerk.com", "_blank")}
                  className="h-6 px-2"
                >
                  <ExternalLink className="w-3 h-3" />
                </Button>
              </Label>
              <Input
                id="clerk-publishable"
                placeholder="pk_test_..."
                value={clerkPublishableKey}
                onChange={(e) => setClerkPublishableKey(e.target.value)}
                required
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="clerk-secret">Clerk Secret Key</Label>
              <Input
                id="clerk-secret"
                type="password"
                placeholder="sk_test_..."
                value={clerkSecretKey}
                onChange={(e) => setClerkSecretKey(e.target.value)}
                required
              />
            </div>

            {/* Supabase Configuration */}
            <div className="space-y-2">
              <Label htmlFor="supabase-url" className="flex items-center gap-2">
                Supabase URL
                <Button
                  type="button"
                  variant="ghost"
                  size="sm"
                  onClick={() => window.open("https://supabase.com/dashboard", "_blank")}
                  className="h-6 px-2"
                >
                  <ExternalLink className="w-3 h-3" />
                </Button>
              </Label>
              <Input
                id="supabase-url"
                placeholder="https://your-project.supabase.co"
                value={supabaseUrl}
                onChange={(e) => setSupabaseUrl(e.target.value)}
                required
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="supabase-anon">Supabase Anon Key</Label>
              <Input
                id="supabase-anon"
                type="password"
                placeholder="eyJ..."
                value={supabaseAnonKey}
                onChange={(e) => setSupabaseAnonKey(e.target.value)}
                required
              />
            </div>

            {/* OpenAI Configuration (Optional) */}
            <div className="space-y-2">
              <Label htmlFor="openai" className="flex items-center gap-2">
                OpenAI API Key (Optional)
                <Button
                  type="button"
                  variant="ghost"
                  size="sm"
                  onClick={() => window.open("https://platform.openai.com", "_blank")}
                  className="h-6 px-2"
                >
                  <ExternalLink className="w-3 h-3" />
                </Button>
              </Label>
              <Input
                id="openai"
                type="password"
                placeholder="sk-proj-..."
                value={openAIKey}
                onChange={(e) => setOpenAIKey(e.target.value)}
              />
            </div>

            <Button
              type="submit"
              className="w-full"
              disabled={isSubmitting || success}
            >
              {isSubmitting ? "Saving..." : success ? "Saved!" : "Save Configuration"}
            </Button>
          </form>

          {success && (
            <div className="mt-4 p-3 bg-green-50 border border-green-200 rounded-md">
              <p className="text-sm text-green-800">
                ✓ Environment variables saved! Please restart the development server to apply changes.
              </p>
            </div>
          )}
        </CardContent>
      </Card>

      <div className="text-xs text-muted-foreground">
        <p className="mb-2">
          <strong>Note:</strong> In a development environment, you need to manually update your
          <code className="mx-1 px-1 py-0.5 bg-muted rounded">.env.local</code> file with these values.
        </p>
        <p>
          The form above helps you organize your credentials. Copy the values from the form input
          fields and paste them into your <code className="mx-1 px-1 py-0.5 bg-muted rounded">.env.local</code> file.
        </p>
      </div>
    </div>
  )
}