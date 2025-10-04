#!/bin/bash

# Techsped Stock Alerts - Quick Deployment Setup Script
# This script helps you prepare the stock alerts app for deployment

echo "🚀 Techsped Stock Alerts - Deployment Setup"
echo "=========================================="

# Check if Node.js is installed
if ! command -v node &> /dev/null; then
    echo "❌ Node.js is not installed. Please install Node.js 18+ first."
    echo "Visit: https://nodejs.org/"
    exit 1
fi

# Check Node.js version
NODE_VERSION=$(node -v | cut -d'v' -f2)
echo "✅ Node.js $NODE_VERSION detected"

# Install dependencies
echo "📦 Installing dependencies..."
npm install

if [ $? -ne 0 ]; then
    echo "❌ Failed to install dependencies"
    exit 1
fi

echo "✅ Dependencies installed successfully"

# Create .env.local template
if [ ! -f .env.local ]; then
    echo "📝 Creating .env.local template..."
    cat > .env.local << EOF
# Clerk Authentication
NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY=pk_test_your_publishable_key_here
CLERK_SECRET_KEY=sk_test_your_secret_key_here

# Supabase Database
NEXT_PUBLIC_SUPABASE_URL=https://your-project-id.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=eyJ_your_anon_key_here

# AI Integration (Required for natural language alerts)
OPENAI_API_KEY=sk-your-openai-key-here

# Optional: Anthropic AI
# ANTHROPIC_API_KEY=sk-ant-your-anthropic-key-here
EOF
    echo "✅ Created .env.local template"
    echo "⚠️  Please edit .env.local with your actual API keys"
else
    echo "✅ .env.local already exists"
fi

# Test build
echo "🔨 Testing build..."
npm run build

if [ $? -ne 0 ]; then
    echo "❌ Build failed. Please fix errors before deploying."
    exit 1
fi

echo "✅ Build successful"

echo ""
echo "🎉 Setup complete! Next steps:"
echo ""
echo "1. Get your API keys:"
echo "   - Clerk: https://dashboard.clerk.com/"
echo "   - Supabase: https://supabase.com/dashboard"
echo "   - OpenAI: https://platform.openai.com/api-keys"
echo ""
echo "2. Edit .env.local with your actual API keys"
echo ""
echo "3. Set up your Supabase database:"
echo "   - Create a new project at https://supabase.com/dashboard"
echo "   - Run supabase/migrations/003_stock_schema.sql"
echo "   - Run supabase/migrations/004_stock_rls.sql"
echo ""
echo "4. Deploy Edge Functions:"
echo "   - supabase functions deploy price-ingestion"
echo "   - supabase functions deploy alert-evaluation"
echo ""
echo "5. Deploy to Vercel:"
echo "   - Push to GitHub: git init && git add . && git commit -m 'Initial commit'"
echo "   - Import repository in Vercel dashboard"
echo "   - Add environment variables from .env.local"
echo "   - Deploy!"
echo ""
echo "6. Set up the scheduler:"
echo "   - npm install node-cron node-fetch"
echo "   - node scripts/schedule-functions.js"
echo ""
echo "📖 For detailed instructions, see DEPLOYMENT-STOCK.md"
echo ""
echo "🚀 Your stock alerts application is ready to deploy!"