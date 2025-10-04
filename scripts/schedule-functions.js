#!/usr/bin/env node

// Script to schedule Supabase Edge Functions for price ingestion and alert evaluation

const cron = require('node-cron');
const fetch = require('node-fetch');

// Configuration
const SUPABASE_URL = process.env.SUPABASE_URL;
const SUPABASE_ANON_KEY = process.env.SUPABASE_ANON_KEY;

if (!SUPABASE_URL || !SUPABASE_ANON_KEY) {
  console.error('Please set SUPABASE_URL and SUPABASE_ANON_KEY environment variables');
  process.exit(1);
}

// Edge Function URLs
const PRICE_INGESTION_URL = `${SUPABASE_URL}/functions/v1/price-ingestion`;
const ALERT_EVALUATION_URL = `${SUPABASE_URL}/functions/v1/alert-evaluation`;

async function callFunction(url, functionName) {
  try {
    console.log(`Calling ${functionName}...`);

    const response = await fetch(url, {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${SUPABASE_ANON_KEY}`,
        'Content-Type': 'application/json',
      },
    });

    if (!response.ok) {
      throw new Error(`HTTP ${response.status}: ${response.statusText}`);
    }

    const result = await response.json();
    console.log(`${functionName} completed:`, result);
    return result;
  } catch (error) {
    console.error(`Error in ${functionName}:`, error.message);
    return null;
  }
}

// Schedule price ingestion every 5 minutes during market hours
cron.schedule('*/5 9-17 * * 1-5', async () => {
  console.log('Running scheduled price ingestion...');
  await callFunction(PRICE_INGESTION_URL, 'Price Ingestion');
}, {
  timezone: 'America/New_York'
});

// Schedule alert evaluation every 2 minutes
cron.schedule('*/2 * * * *', async () => {
  console.log('Running scheduled alert evaluation...');
  await callFunction(ALERT_EVALUATION_URL, 'Alert Evaluation');
});

console.log('Scheduler started:');
console.log('- Price ingestion: Every 5 minutes during market hours (9 AM - 5 PM EST, Monday-Friday)');
console.log('- Alert evaluation: Every 2 minutes, 24/7');
console.log('Press Ctrl+C to stop');

// Keep the process running
process.stdin.resume();

// Graceful shutdown
process.on('SIGINT', () => {
  console.log('\nShutting down scheduler...');
  process.exit(0);
});

process.on('SIGTERM', () => {
  console.log('\nShutting down scheduler...');
  process.exit(0);
});