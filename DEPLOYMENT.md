# Backend Deployment Guide

This guide explains how to deploy the backend API to Vercel so your app can use AI-generated content in production (TestFlight/App Store).

## Prerequisites

1. A Vercel account (free): https://vercel.com
2. An OpenAI API key: https://platform.openai.com/api-keys

## Step 1: Install Vercel CLI (Optional)

```bash
npm install -g vercel
```

Or use the Vercel web dashboard (easier for first time).

## Step 2: Deploy to Vercel

### Option A: Using Vercel CLI (Recommended)

1. Login to Vercel:
```bash
vercel login
```

2. Deploy from the project directory:
```bash
vercel
```

3. Follow the prompts:
   - Set up and deploy? **Yes**
   - Which scope? **Your account**
   - Link to existing project? **No**
   - Project name? **craft-companion-api** (or your choice)
   - Directory? **./  (press Enter)**
   - Override settings? **No**

4. Vercel will deploy and give you a URL like: `https://craft-companion-api.vercel.app`

### Option B: Using Vercel Dashboard (Web)

1. Go to https://vercel.com/new
2. Import your Git repository (or upload the project)
3. Vercel will auto-detect settings
4. Click **Deploy**
5. Get your deployment URL from the dashboard

## Step 3: Add Environment Variables

### In Vercel Dashboard:

1. Go to your project in Vercel
2. Click **Settings** → **Environment Variables**
3. Add this variable:
   - **Name**: `OPENAI_API_KEY`
   - **Value**: Your OpenAI API key (starts with `sk-...`)
   - **Environment**: Select all (Production, Preview, Development)
4. Click **Save**

### Using Vercel CLI:

```bash
vercel env add OPENAI_API_KEY
```
Paste your OpenAI API key when prompted.

## Step 4: Configure Your App

1. Create a `.env` file in your project root (if not exists):
```bash
EXPO_PUBLIC_BACKEND_URL=https://your-vercel-url.vercel.app
```

Replace `your-vercel-url.vercel.app` with your actual Vercel deployment URL.

2. For production builds, add this to your build configuration or EAS secrets.

## Step 5: Test the Backend

Test your API endpoint:

```bash
curl -X POST https://your-vercel-url.vercel.app/api/generate-project \
  -H "Content-Type: application/json" \
  -d '{"projectName":"iron farm","difficulty":"easy","edition":"java","language":"en"}'
```

You should get a JSON response with project data.

## Step 6: Update Your App in Vibecode

In the Vibecode app ENV tab, add:
- **Variable**: `EXPO_PUBLIC_BACKEND_URL`
- **Value**: `https://your-vercel-url.vercel.app`

## How It Works

- **Development**: Uses OpenAI API directly (if key is in .env)
- **Production (with backend)**: Calls your Vercel API endpoints
- **Production (without backend)**: Falls back to local templates

The app automatically detects which method to use based on:
1. Is `EXPO_PUBLIC_BACKEND_URL` set? → Use backend
2. Is `EXPO_PUBLIC_VIBECODE_OPENAI_API_KEY` set? → Use OpenAI directly
3. Neither? → Use fallback templates

## Vercel Free Tier Limits

- 100 GB bandwidth per month
- 100,000 requests per month
- Serverless function execution: 100 GB-hours

This is **more than enough** for a small to medium app.

## Monitoring

View your API usage in the Vercel dashboard:
- Go to your project
- Click **Analytics** to see request counts
- Click **Logs** to debug issues

## Troubleshooting

### "Server configuration error"
- Make sure `OPENAI_API_KEY` is set in Vercel environment variables
- Redeploy after adding environment variables

### CORS errors
- All endpoints include CORS headers
- If you still get errors, check your Vercel deployment logs

### Timeout errors
- Vercel free tier has 10-second timeout for serverless functions
- OpenAI responses are usually 2-5 seconds, so this should be fine

## Cost Estimate

With OpenAI GPT-4o pricing:
- Input: ~$0.0025 per 1K tokens
- Output: ~$0.01 per 1K tokens
- Average request: ~$0.01-0.02

For 1000 users generating 5 projects each = 5000 requests = ~$50-100/month

## Next Steps

After deployment:
1. Test in TestFlight with the backend URL configured
2. Monitor usage in Vercel dashboard
3. Monitor costs in OpenAI dashboard
4. Consider caching frequently requested items (future optimization)
