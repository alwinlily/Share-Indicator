# Edge Functions Scheduler

This document explains how to set up and run the Supabase Edge Functions scheduler for the stock market alert system.

## Overview

The scheduler automatically runs two Edge Functions:
1. **Price Ingestion** - Fetches stock prices and updates the database
2. **Alert Evaluation** - Checks if any alerts should be triggered

## Setup

### 1. Install Dependencies

```bash
npm install node-cron node-fetch
```

### 2. Set Environment Variables

```bash
export SUPABASE_URL="https://your-project.supabase.co"
export SUPABASE_ANON_KEY="eyJ..."
```

### 3. Deploy Edge Functions

First, deploy the Edge Functions to your Supabase project:

```bash
supabase functions deploy price-ingestion
supabase functions deploy alert-evaluation
```

### 4. Set Environment Variables for Edge Functions

```bash
supabase secrets set SUPABASE_URL="https://your-project.supabase.co"
supabase secrets set SUPABASE_SERVICE_ROLE_KEY="your-service-role-key"
```

## Running the Scheduler

### Development Mode

```bash
node scripts/schedule-functions.js
```

### Production Mode

For production deployment, consider using:

1. **PM2** (Process Manager for Node.js)
```bash
npm install -g pm2
pm2 start scripts/schedule-functions.js --name "stock-alerts-scheduler"
pm2 save
pm2 startup
```

2. **Docker**
```dockerfile
FROM node:18-alpine
WORKDIR /app
COPY package*.json ./
RUN npm install
COPY . .
CMD ["node", "scripts/schedule-functions.js"]
```

3. **Serverless Functions** (AWS Lambda, Google Cloud Functions, etc.)

## Schedule Configuration

The scheduler runs with the following schedule:

### Price Ingestion
- **Frequency**: Every 5 minutes
- **Hours**: 9 AM - 5 PM EST
- **Days**: Monday - Friday (market days)
- **Timezone**: America/New_York

### Alert Evaluation
- **Frequency**: Every 2 minutes
- **Hours**: 24/7
- **Days**: Every day

## Monitoring

### PM2 Monitoring
```bash
pm2 status
pm2 logs stock-alerts-scheduler
```

### Manual Testing
```bash
# Test price ingestion
curl -X POST "${SUPABASE_URL}/functions/v1/price-ingestion" \
  -H "Authorization: Bearer ${SUPABASE_ANON_KEY}"

# Test alert evaluation
curl -X POST "${SUPABASE_URL}/functions/v1/alert-evaluation" \
  -H "Authorization: Bearer ${SUPABASE_ANON_KEY}"
```

## Troubleshooting

### Common Issues

1. **Edge Function Not Found**
   - Make sure functions are deployed: `supabase functions list`
   - Check function names match exactly

2. **Permission Denied**
   - Verify environment variables are set correctly
   - Check that service role key has proper permissions

3. **Database Connection Issues**
   - Verify database migrations are applied
   - Check RLS policies allow function access

4. **External API Issues**
   - Monitor rate limits for price data APIs
   - Implement retry logic for failed requests

### Logs

Check Edge Function logs:
```bash
supabase functions logs price-ingestion --follow
supabase functions logs alert-evaluation --follow
```

## Architecture

```
Scheduler (node-cron)
    │
    ├── Price Ingestion Function
    │   ├── Fetch symbols from database
    │   ├── Get prices from external APIs
    │   ├── Update price_snapshots table
    │   └── Update latest_prices table
    │
    └── Alert Evaluation Function
        ├── Get active alerts
        ├── Check alert conditions
        ├── Record triggered alerts
        └── Send notifications (WhatsApp/Telegram)
```

## Security Considerations

1. **Environment Variables**: Never commit sensitive keys to version control
2. **Rate Limiting**: Implement proper rate limiting for external APIs
3. **Error Handling**: Ensure graceful failure handling
4. **Monitoring**: Set up alerts for function failures