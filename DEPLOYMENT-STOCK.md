# Techsped Stock Alerts - Deployment Guide

This guide will help you deploy the Techsped Stock Alerts application to production.

## 🚀 Quick Start

The application is ready for deployment with:
- ✅ Complete stock market alert system
- ✅ AI-powered natural language alert creation
- ✅ WhatsApp & Telegram notifications
- ✅ Real-time price monitoring
- ✅ Multi-tenant security with Clerk + Supabase

## Prerequisites

- Node.js 18+ and npm installed
- Git installed
- Vercel account (recommended) or other hosting platform
- Supabase account
- Clerk account
- OpenAI API key (for AI features)

## Step 1: Set Up Supabase

### 1.1 Create Supabase Project

1. Go to [supabase.com](https://supabase.com)
2. Click "Start your project"
3. Sign up/log in
4. Click "New Project"
5. Enter project details:
   - **Name**: `techsped-stock-alerts`
   - **Database Password**: Generate a strong password (save it!)
   - **Region**: Choose closest to your users
6. Click "Create new project"
7. Wait for project to be ready (2-3 minutes)

### 1.2 Get Supabase Credentials

1. In your Supabase dashboard, go to **Settings** → **API**
2. Copy these values:
   - **Project URL** (starts with `https://`)
   - **anon public** API key (starts with `eyJ...`)
   - **service_role** key (for Edge Functions)

### 1.3 Run Database Migrations

1. In Supabase dashboard, go to **SQL Editor**
2. Click "New query"
3. Copy the entire contents of `supabase/migrations/003_stock_schema.sql`
4. Paste into the editor and click "Run"
5. Click "New query" again
6. Copy the entire contents of `supabase/migrations/004_stock_rls.sql`
7. Paste into the editor and click "Run"

### 1.4 Configure Supabase Auth

1. Go to **Authentication** → **Settings**
2. Under **JWT Settings**, set **JWT expiry** to 3600 seconds
3. Under **Redirect URLs**, add:
   - `http://localhost:3095` (for development)
   - `https://your-domain.vercel.app` (replace with your actual domain)

### 1.5 Deploy Edge Functions

1. Install Supabase CLI:
   ```bash
   npm install -g supabase
   ```

2. Login to Supabase:
   ```bash
   supabase login
   ```

3. Deploy Edge Functions:
   ```bash
   supabase functions deploy price-ingestion
   supabase functions deploy alert-evaluation
   ```

4. Set environment variables for Edge Functions:
   ```bash
   supabase secrets set SUPABASE_URL="https://your-project.supabase.co"
   supabase secrets set SUPABASE_SERVICE_ROLE_KEY="your-service-role-key"
   ```

## Step 2: Set Up Clerk

### 2.1 Create Clerk Application

1. Go to [clerk.com](https://clerk.com)
2. Sign up/log in
3. Click "Add application"
4. Choose your authentication methods (enable "Email + Password")
5. Under **User & Session**, configure:
   - **Session token lifetime**: 1 week
   - **Sign in URL**: `/sign-in`
   - **Sign up URL**: `/sign-up`
6. Click "Create application"

### 2.2 Get Clerk Credentials

1. In your Clerk dashboard, go to **API Keys**
2. Copy these values:
   - **Publishable Key** (starts with `pk_test_...`)
   - **Secret Key** (starts with `sk_test_...`)

### 2.3 Configure Clerk Redirect URLs

1. Go to **Paths** in Clerk dashboard
2. Add these URLs:
   - `http://localhost:3095/*` (development)
   - `https://your-domain.vercel.app/*` (production)

## Step 3: Set Up OpenAI (Required for AI Features)

### 3.1 Get OpenAI API Key

1. Go to [openai.com](https://openai.com)
2. Sign up/log in
3. Go to **API Keys** → **Create new secret key**
4. Copy the key (starts with `sk-...`)

## Step 4: Configure Environment Variables

### 4.1 Create `.env.local` file

Create a file named `.env.local` in the project root:

```bash
# Clerk Authentication
NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY=pk_test_your_publishable_key_here
CLERK_SECRET_KEY=sk_test_your_secret_key_here

# Supabase Database
NEXT_PUBLIC_SUPABASE_URL=https://your-project-id.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=eyJ_your_anon_key_here

# AI Integration (Required for natural language alerts)
OPENAI_API_KEY=sk-your-openai-key-here

# Optional: Anthropic AI
ANTHROPIC_API_KEY=sk-ant-your-anthropic-key-here
```

### 4.2 Test Locally

1. Install dependencies:
   ```bash
   npm install
   ```

2. Start development server:
   ```bash
   npm run dev
   ```

3. Go to `http://localhost:3095` and test the app:
   - Sign up as a new user
   - Create a watchlist and add stock symbols
   - Create alerts using AI creator
   - Test notification channel setup

## Step 5: Deploy to Vercel (Recommended)

### 5.1 Deploy via Vercel Dashboard (Easiest)

1. Push your code to GitHub:
   ```bash
   git init
   git add .
   git commit -m "Initial commit - Techsped Stock Alerts"
   git branch -M main
   git remote add origin https://github.com/yourusername/techsped-stock-alerts.git
   git push -u origin main
   ```

2. Go to [vercel.com](https://vercel.com)
3. Sign up/log in with your GitHub account
4. Click "Add New..." → "Project"
5. Import your GitHub repository
6. Configure the project:
   - **Framework Preset**: Next.js
   - **Root Directory**: `./`
   - **Build Command**: `npm run build`
   - **Install Command**: `npm install`
   - **Output Directory**: `.next`

7. Add Environment Variables:
   ```
   NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY=pk_test_...
   CLERK_SECRET_KEY=sk_test_...
   NEXT_PUBLIC_SUPABASE_URL=https://...
   NEXT_PUBLIC_SUPABASE_ANON_KEY=eyJ...
   OPENAI_API_KEY=sk-...
   ```

8. Click "Deploy"
9. Wait for deployment to complete (2-3 minutes)

### 5.2 Update Production URLs

After deployment, update your services:

1. **Clerk**: Add your Vercel URL to redirect URLs and allowed origins
2. **Supabase**: Add your Vercel URL to CORS settings if needed

## Step 6: Set Up Price Data Scheduler

### 6.1 Deploy the Scheduler

The scheduler runs Edge Functions automatically:

1. **Option 1: Use the provided Node.js scheduler**
   ```bash
   # Install dependencies on your server
   npm install node-cron node-fetch

   # Run the scheduler
   node scripts/schedule-functions.js
   ```

2. **Option 2: Use PM2 for production**
   ```bash
   npm install -g pm2
   pm2 start scripts/schedule-functions.js --name "stock-alerts-scheduler"
   pm2 save
   pm2 startup
   ```

3. **Option 3: Use serverless functions (AWS Lambda, etc.)**

### 6.2 Configure Environment Variables for Scheduler

```bash
export SUPABASE_URL="https://your-project.supabase.co"
export SUPABASE_ANON_KEY="eyJ_your_anon_key_here"
```

## Step 7: Post-Deployment Setup

### 7.1 Verify Everything Works

1. Visit your deployed app
2. Test user registration and login
3. Create a watchlist and add symbols
4. Create alerts using both manual and AI methods
5. Set up WhatsApp/Telegram channels
6. Test notification channels

### 7.2 Set Up Custom Domain (Optional)

1. In Vercel dashboard, go to **Domains**
2. Add your custom domain
3. Follow DNS instructions
4. Update Clerk and Supabase with your custom domain

### 7.3 Add Sample Stock Symbols

Populate your database with some common stock symbols:

```sql
INSERT INTO symbols (ticker, exchange, name, sector, is_active) VALUES
('AAPL', 'NASDAQ', 'Apple Inc.', 'Technology', true),
('GOOGL', 'NASDAQ', 'Alphabet Inc.', 'Technology', true),
('MSFT', 'NASDAQ', 'Microsoft Corporation', 'Technology', true),
('AMZN', 'NASDAQ', 'Amazon.com Inc.', 'Consumer Cyclical', true),
('TSLA', 'NASDAQ', 'Tesla Inc.', 'Automotive', true),
('META', 'NASDAQ', 'Meta Platforms Inc.', 'Technology', true),
('NVDA', 'NASDAQ', 'NVIDIA Corporation', 'Technology', true),
('JPM', 'NYSE', 'JPMorgan Chase & Co.', 'Financial Services', true),
('V', 'NYSE', 'Visa Inc.', 'Financial Services', true),
('WMT', 'NYSE', 'Walmart Inc.', 'Consumer Defensive', true);
```

## Environment Variables Reference

| Variable | Description | Required |
|----------|-------------|----------|
| `NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY` | Clerk public key | ✅ |
| `CLERK_SECRET_KEY` | Clerk secret key | ✅ |
| `NEXT_PUBLIC_SUPABASE_URL` | Supabase project URL | ✅ |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | Supabase anonymous key | ✅ |
| `OPENAI_API_KEY` | OpenAI API key (for AI alerts) | ✅ |
| `ANTHROPIC_API_KEY` | Anthropic API key (optional) | ❌ |

## 📊 Application Features

Your deployed application includes:

### Core Features
- 📈 **Real-time stock price monitoring**
- 🚨 **Automated price alerts with multiple rule types**
- 🤖 **AI-powered natural language alert creation**
- 📱 **WhatsApp & Telegram notifications**
- 📋 **Multiple watchlists management**
- 🔒 **Multi-tenant security with RLS**

### Alert Types
- **Price Cross**: Alerts when stock crosses specific price levels
- **Percentage Change**: Alerts for percentage movements over time
- **Range Break**: Alerts when stock breaks out of trading ranges

### Notification Channels
- **WhatsApp**: Via WAHA integration
- **Telegram**: Via bot integration
- **Throttling**: Configurable notification frequency

## 🔧 Edge Functions

### Price Ingestion Function
- Runs every 5 minutes during market hours
- Fetches stock prices from external APIs
- Updates `price_snapshots` and `latest_prices` tables

### Alert Evaluation Function
- Runs every 2 minutes, 24/7
- Evaluates all active alerts against current prices
- Triggers notifications and records alert events

## Troubleshooting

### Common Issues

1. **Edge Functions Not Working**
   - Verify functions are deployed: `supabase functions list`
   - Check environment variables: `supabase secrets list`
   - Review function logs: `supabase functions logs price-ingestion --follow`

2. **AI Features Not Working**
   - Verify OpenAI API key is set correctly
   - Check API key has proper permissions
   - Review API usage limits

3. **Notifications Not Sending**
   - Verify WhatsApp/Telegram configurations in settings
   - Test notification channels manually
   - Check Edge Function logs for errors

4. **Price Data Not Updating**
   - Ensure scheduler is running
   - Check that symbols are marked as active
   - Verify external API connectivity

### Getting Help

1. Check Vercel deployment logs
2. Review Supabase Edge Function logs
3. Check Clerk dashboard for authentication errors
4. Look at browser console for JavaScript errors

## Security Considerations

1. **Never commit `.env.local` to Git**
2. **Use strong, unique API keys**
3. **Enable 2FA on all service accounts**
4. **Regularly rotate API keys**
5. **Monitor database usage and OpenAI API costs**
6. **Set up backup for Supabase database**

## 🚀 Next Steps

After successful deployment:

1. **Set up monitoring and alerts**
2. **Configure custom domain**
3. **Set up production scheduler**
4. **Add more stock symbols to database**
5. **Configure external price data APIs**
6. **Set up automated database backups**
7. **Monitor OpenAI API usage and costs**

Your Techsped Stock Alerts application is now live and ready for users! 🎉

## 📈 Testing the Application

After deployment, test these key features:

1. **User Registration & Login**
2. **Creating Watchlists**
3. **Adding Stock Symbols**
4. **Manual Alert Creation**
5. **AI Alert Creation** (try: "Alert me when AAPL crosses $200")
6. **Notification Channel Setup**
7. **Channel Testing**
8. **Alert Triggering** (simulated via Edge Functions)

The application provides a complete stock market monitoring solution with AI-powered alert creation!