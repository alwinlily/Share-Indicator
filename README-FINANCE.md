# Techsped Finance App

A comprehensive expense, debt & investment tracking application built with Next.js, Supabase, and Clerk.

## 🚀 Features

- **Financial Dashboard**: Charts, insights, and summary cards
- **Transaction Management**: Track income, expenses, transfers, and investments
- **Debt Tracking**: Manage receivables and payables with payment recording
- **Multi-Currency Support**: Support for multiple currencies (default: IDR)
- **Category Management**: Organize transactions with custom categories
- **Wallet Management**: Track multiple accounts (cash, bank, e-wallet, investment)
- **User Authentication**: Secure authentication with Clerk
- **Responsive Design**: Works on desktop, tablet, and mobile
- **Dark Mode**: Built-in theme switching

## 🛠 Tech Stack

- **Frontend**: Next.js 15, TypeScript, TailwindCSS
- **UI Components**: shadcn/ui, Radix UI
- **Database**: Supabase (PostgreSQL)
- **Authentication**: Clerk
- **Charts**: Recharts
- **Date Handling**: date-fns
- **Deployment**: Vercel (recommended)

## 📋 Prerequisites

- Node.js 18+
- npm or yarn
- Git
- Supabase account
- Clerk account

## 🚀 Quick Start

### 1. Clone and Setup

```bash
# Clone the repository
git clone <your-repo-url>
cd techsped-finance

# Run the setup script
npm run setup:deploy
```

Or manually:

```bash
# Install dependencies
npm install

# Create environment file
cp .env.example .env.local
# Edit .env.local with your API keys
```

### 2. Set Up Services

#### Supabase
1. Create a new project at [supabase.com](https://supabase.com)
2. Run the SQL migrations in `supabase/migrations/`
3. Get your Project URL and API Key

#### Clerk
1. Create an application at [clerk.com](https://clerk.com)
2. Get your Publishable and Secret keys
3. Configure redirect URLs

### 3. Configure Environment Variables

Edit `.env.local`:

```env
# Clerk Authentication
NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY=pk_test_your_key_here
CLERK_SECRET_KEY=sk_test_your_key_here

# Supabase Database
NEXT_PUBLIC_SUPABASE_URL=https://your-project.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=eyJ_your_key_here
```

### 4. Run Development Server

```bash
npm run dev
```

Visit `http://localhost:3000` to see the app.

## 📖 Detailed Deployment Guide

For comprehensive deployment instructions, see [DEPLOYMENT.md](./DEPLOYMENT.md).

## 📁 Project Structure

```
src/
├── app/                    # Next.js App Router
│   ├── api/               # API routes
│   ├── dashboard/         # Dashboard page
│   ├── transactions/      # Transactions page
│   ├── debts/            # Debts page
│   ├── settings/         # Settings page
│   └── page.tsx          # Home page
├── components/
│   ├── ui/                # shadcn/ui components
│   ├── dashboard.tsx      # Dashboard component
│   ├── transactions.tsx   # Transactions component
│   ├── debts.tsx         # Debts component
│   ├── settings.tsx      # Settings component
│   └── onboarding.tsx    # Onboarding component
├── lib/
│   ├── supabase.ts        # Supabase client
│   ├── database.types.ts  # TypeScript types
│   └── utils.ts           # Utility functions
└── middleware.ts          # Clerk middleware
```

## 🎯 Key Features in Detail

### Dashboard
- Financial summary cards (income, expenses, cashflow)
- Wallet balances overview
- Debt status (receivables, payables, overdue)
- Top expense categories with charts
- Period filtering (this month, last 30 days, etc.)

### Transactions
- Full CRUD operations
- Multiple transaction types (expense, income, transfer, investment)
- Advanced filtering and search
- Category and counterparty management
- Support for tags and attachments

### Debt Management
- Receivables and payables tracking
- Payment recording with partial payments
- Automatic status calculation (open, partial, closed, overdue)
- Payment history tracking
- Reminder system foundation

### Settings
- Wallet management (cash, bank, e-wallet, investment)
- Category management with custom colors
- Counterparty management (people and companies)
- User profile configuration

## 🔧 Development Commands

```bash
npm run dev          # Start development server
npm run build        # Build for production
npm run start        # Start production server
npm run lint         # Run ESLint
npm run type-check   # TypeScript type checking
npm run setup:deploy # Run deployment setup script
```

## 🔐 Security Features

- Row Level Security (RLS) on all database tables
- Clerk JWT authentication
- Multi-tenant data isolation
- API route protection
- Environment variable validation

## 🌍 Localization

- Default currency: Indonesian Rupiah (IDR)
- Default timezone: Asia/Jakarta
- Indonesian category presets
- Support for multiple currencies

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'Add some amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

## 📄 License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

## 🆘 Support

If you encounter any issues:

1. Check the [DEPLOYMENT.md](./DEPLOYMENT.md) guide
2. Review the troubleshooting section
3. Check Vercel deployment logs
4. Review Supabase and Clerk dashboards for errors

## 🗺 Roadmap

- [ ] AI-powered transaction categorization
- [ ] Advanced reminder system with notifications
- [ ] OCR receipt scanning
- [ ] Multi-user collaboration
- [ ] Advanced reporting and export
- [ ] Mobile app development

---

Built with ❤️ using Next.js, Supabase, and Clerk.