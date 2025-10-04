#!/bin/bash

# Techsped Finance App - Quick Deployment Setup Script
# This script helps you prepare the app for deployment

echo "🚀 Techsped Finance App - Deployment Setup"
echo "=========================================="

# Check if Node.js is installed
if ! command -v node &> /dev/null; then
    echo "❌ Node.js is not installed. Please install Node.js 18+ first."
    echo "Visit: https://nodejs.org/"
    exit 1
fi

# Check Node.js version
NODE_VERSION=$(node -v | cut -d'v' -f2)
REQUIRED_VERSION="18.0.0"

if ! node -e "process.exit(require('semver').gte('$NODE_VERSION', '$REQUIRED_VERSION') ? 0 : 1)" 2>/dev/null; then
    echo "❌ Node.js version $NODE_VERSION is too old. Please upgrade to 18+"
    exit 1
fi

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

# Optional: AI Integration
# OPENAI_API_KEY=sk-your-openai-key-here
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
echo ""
echo "2. Edit .env.local with your actual API keys"
echo ""
echo "3. Set up your Supabase database:"
echo "   - Run the SQL files in supabase/migrations/"
echo ""
echo "4. Deploy to Vercel:"
echo "   - Push to GitHub"
echo "   - Import repository in Vercel dashboard"
echo "   - Add environment variables"
echo "   - Deploy!"
echo ""
echo "📖 For detailed instructions, see DEPLOYMENT.md"
echo ""
echo "🚀 Ready to deploy!"