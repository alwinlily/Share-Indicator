# Techsped Finance App - Deployment Guide

This guide will help you deploy the Techsped Finance app to production.

## Prerequisites

- Node.js 18+ and npm installed
- Git installed
- Vercel account (recommended) or other hosting platform
- Supabase account
- Clerk account

## Step 1: Set Up Supabase

### 1.1 Create Supabase Project

1. Go to [supabase.com](https://supabase.com)
2. Click "Start your project"
3. Sign up/log in
4. Click "New Project"
5. Enter project details:
   - **Name**: `techsped-finance`
   - **Database Password**: Generate a strong password (save it!)
   - **Region**: Choose closest to your users (Singapore recommended for Indonesia)
6. Click "Create new project"
7. Wait for project to be ready (2-3 minutes)

### 1.2 Get Supabase Credentials

1. In your Supabase dashboard, go to **Settings** → **API**
2. Copy these values:
   - **Project URL** (starts with `https://`)
   - **anon public** API key (starts with `eyJ...`)

### 1.3 Run Database Migrations

1. In Supabase dashboard, go to **SQL Editor**
2. Click "New query"
3. Copy the entire contents of `supabase/migrations/001_techsped_schema.sql`
4. Paste into the editor and click "Run"
5. Click "New query" again
6. Copy the entire contents of `supabase/migrations/002_rls_policies.sql`
7. Paste into the editor and click "Run"

### 1.4 Configure Supabase Auth

1. Go to **Authentication** → **Settings**
2. Under **JWT Settings**, set **JWT expiry** to a reasonable time (e.g., 3600 seconds)
3. Under **Redirect URLs**, add:
   - `http://localhost:3000` (for development)
   - `https://your-domain.vercel.app` (replace with your actual domain)

## Step 2: Set Up Clerk

### 2.1 Create Clerk Application

1. Go to [clerk.com](https://clerk.com)
2. Sign up/log in
3. Click "Add application"
4. Choose your authentication methods (at least enable "Email + Password")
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

### 2.3 Configure Clerk Webhooks (Optional but Recommended)

1. Go to **Webhooks** in Clerk dashboard
2. Click "Add Endpoint"
3. Set:
   - **Endpoint URL**: `https://your-domain.vercel.app/api/webhooks/clerk`
   - **Events**: Select `user.created`, `user.updated`
   - **Signing Secret**: Copy this for later

## Step 3: Configure Environment Variables

### 3.1 Create `.env.local` file

Create a file named `.env.local` in the project root:

```bash
# Clerk Authentication
NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY=pk_test_your_publishable_key_here
CLERK_SECRET_KEY=sk_test_your_secret_key_here

# Supabase Database
NEXT_PUBLIC_SUPABASE_URL=https://your-project-id.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=eyJ_your_anon_key_here

# Optional: AI Integration
# OPENAI_API_KEY=sk-your-openai-key-here
# ANTHROPIC_API_KEY=sk-ant-your-anthropic-key-here
```

Replace the placeholder values with your actual keys.

### 3.2 Test Locally

1. Install dependencies:
   ```bash
   npm install
   ```

2. Start development server:
   ```bash
   npm run dev
   ```

3. Go to `http://localhost:3000` and test the app:
   - Sign up as a new user
   - Complete onboarding
   - Create a transaction
   - Check that everything works

## Step 4: Deploy to Vercel (Recommended)

### 4.1 Install Vercel CLI (Optional)

If you want to deploy via CLI:
```bash
npm i -g vercel
```

### 4.2 Deploy via Vercel Dashboard (Easiest)

1. Push your code to GitHub:
   ```bash
   git init
   git add .
   git commit -m "Initial commit"
   git branch -M main
   git remote add origin https://github.com/yourusername/techsped-finance.git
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
   - Click "Environment Variables"
   - Add all the variables from your `.env.local` file
   - **Important**: Don't add the `NEXT_PUBLIC_` prefix for server-side variables

8. Click "Deploy"
9. Wait for deployment to complete (2-3 minutes)

### 4.3 Update Production URLs

After deployment, update your services:

1. **Clerk**: Add your Vercel URL to redirect URLs
2. **Supabase**: Add your Vercel URL to allowed origins
3. **Webhooks**: Update webhook URLs to use your production domain

## Step 5: Post-Deployment Setup

### 5.1 Verify Everything Works

1. Visit your deployed app
2. Test user registration and login
3. Create a test transaction
4. Check all features work correctly

### 5.2 Set Up Custom Domain (Optional)

1. In Vercel dashboard, go to **Domains**
2. Add your custom domain
3. Follow DNS instructions
4. Update Clerk and Supabase with your custom domain

### 5.3 Configure Monitoring

1. Enable Vercel Analytics for performance monitoring
2. Set up error monitoring (like Sentry if desired)
3. Monitor Supabase database usage

## Alternative Deployment Options

### Netlify

1. Push code to GitHub
2. Connect Netlify to GitHub
3. Set build command: `npm run build`
4. Set publish directory: `.next`
5. Add environment variables in Netlify dashboard

### Railway

1. Install Railway CLI: `npm install -g @railway/cli`
2. Login: `railway login`
3. Deploy: `railway up`
4. Configure environment variables in Railway dashboard

### DigitalOcean App Platform

1. Create account and connect GitHub
2. Choose Next.js template
3. Configure build settings and environment variables
4. Deploy

## Environment Variables Reference

| Variable | Description | Required |
|----------|-------------|----------|
| `NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY` | Clerk public key | ✅ |
| `CLERK_SECRET_KEY` | Clerk secret key | ✅ |
| `NEXT_PUBLIC_SUPABASE_URL` | Supabase project URL | ✅ |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | Supabase anonymous key | ✅ |
| `OPENAI_API_KEY` | OpenAI API key (optional) | ❌ |
| `ANTHROPIC_API_KEY` | Anthropic API key (optional) | ❌ |

## Troubleshooting

### Common Issues

1. **Clerk Authentication Errors**
   - Check that keys are correctly set
   - Verify redirect URLs in Clerk dashboard
   - Ensure NEXT_PUBLIC_ prefix is used for public keys

2. **Supabase Connection Issues**
   - Verify URL and API keys
   - Check that migrations were run successfully
   - Ensure RLS policies are in place

3. **Build Errors**
   - Clear Vercel cache and redeploy
   - Check for any syntax errors in code
   - Verify all dependencies are installed

4. **Database Issues**
   - Run migrations again if needed
   - Check Supabase logs for errors
   - Verify user permissions

### Getting Help

1. Check Vercel deployment logs
2. Review Supabase logs
3. Check Clerk dashboard for errors
4. Look at browser console for JavaScript errors

## Security Considerations

1. **Never commit `.env.local` to Git**
2. **Use strong, unique API keys**
3. **Enable 2FA on all service accounts**
4. **Regularly rotate API keys**
5. **Monitor database usage and costs**
6. **Set up backup for Supabase database**

## Next Steps

After successful deployment:

1. **Set up monitoring and alerts**
2. **Configure custom domain**
3. **Set up email notifications**
4. **Add AI categorization features**
5. **Implement reminder system with Edge Functions**
6. **Add more advanced reporting**
7. **Set up automated backups**

Your Techsped Finance app is now live and ready for users! 🚀