import { SignInButton, SignedIn, SignedOut, UserButton } from "@clerk/nextjs";
import { CheckCircle, Zap, Database, Shield, ExternalLink } from "lucide-react";
import { ThemeToggle } from "@/components/theme-toggle";
import { checkEnvironmentVariables } from "@/lib/env-check";
import Image from "next/image";
import ClientRedirect from "@/components/client-redirect";
import Chat from "@/components/chat";
import EnvForm from "@/components/env-form";

export default function Home() {
  const envStatus = checkEnvironmentVariables();

  return (
    <div className="min-h-screen bg-gradient-to-br from-indigo-50 via-white to-cyan-50 dark:from-gray-900 dark:via-gray-800 dark:to-gray-900">
      {/* Hero Section */}
      <div className="text-center py-12 sm:py-16 relative px-4">
        <div className="absolute top-4 right-4 sm:top-6 sm:right-6">
          <div className="flex items-center gap-2 sm:gap-3">
            <ThemeToggle />
            <SignedOut>
              <SignInButton>
                <button className="inline-flex items-center justify-center whitespace-nowrap rounded-md text-sm font-medium ring-offset-background transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:pointer-events-none disabled:opacity-50 bg-primary text-primary-foreground hover:bg-primary/90 h-9 px-4 py-2 text-xs sm:text-sm">
                  Sign In
                </button>
              </SignInButton>
            </SignedOut>
            <SignedIn>
              <UserButton />
            </SignedIn>
          </div>
        </div>

        <div className="flex flex-col sm:flex-row items-center justify-center gap-3 sm:gap-4 mb-4">
          <Image
            src="/codeguide-logo.png"
            alt="CodeGuide Logo"
            width={50}
            height={50}
            className="rounded-xl sm:w-[60px] sm:h-[60px]"
          />
          <h1 className="text-3xl sm:text-4xl lg:text-5xl font-bold bg-gradient-to-r from-blue-600 via-blue-500 to-blue-400 bg-clip-text text-transparent font-parkinsans">
            CodeGuide Starter
          </h1>
        </div>
        <p className="text-lg sm:text-xl text-muted-foreground max-w-2xl mx-auto px-4">
          Build faster with your AI coding agent
        </p>
      </div>

      <main className="container mx-auto px-4 sm:px-6 pb-12 sm:pb-8 max-w-5xl">
        {envStatus.allConfigured ? (
          <div className="text-center mb-8">
            <div className="text-4xl sm:text-5xl mb-2">🎉</div>
            <div className="font-bold text-lg sm:text-xl mb-1">All Set!</div>
            <div className="text-sm sm:text-base text-muted-foreground">
              Ready for development
            </div>
          </div>
        ) : (
          <>
            <div className="text-center mb-6">
              <div className="text-4xl sm:text-5xl mb-2">⚠️</div>
              <div className="font-semibold text-lg sm:text-xl mb-1">
                Setup Required
              </div>
              <div className="text-sm sm:text-base text-muted-foreground">
                Configure your environment variables below
              </div>
            </div>

            <EnvForm />
          </>
        )}

        {/* Chat Section */}
        <SignedIn>
          {envStatus.allConfigured && (
            <div className="mt-6 sm:mt-8">
              <Chat />
            </div>
          )}
        </SignedIn>
      </main>

      {/* Client-side redirect logic */}
      <ClientRedirect />
    </div>
  );
}