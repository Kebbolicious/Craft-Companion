# Backend Deployment Guide

This guide explains how to deploy the backend API to Vercel so your app can use AI-generated content in production (TestFlight/App Store).

## Prerequisites

1. A GitHub account (free): https://github.com
2. A Vercel account (free): https://vercel.com
3. An OpenAI API key: https://platform.openai.com/api-keys

## Step 1: Upload Project to GitHub

Before deploying to Vercel, you need to upload your project to GitHub.

### Option A: Using GitHub Desktop (Easiest for Beginners)

1. Download and install GitHub Desktop: https://desktop.github.com
2. Open GitHub Desktop
3. Click **File** → **Add Local Repository**
4. Select your project folder
5. Click **Publish repository**
6. Choose a name (e.g., "minecraft-craft-companion")
7. Uncheck "Keep this code private" if you want it public, or leave checked for private
8. Click **Publish repository**
9. Done! Your code is now on GitHub

### Option B: Using GitHub Web (Simple Upload)

1. Go to https://github.com/new
2. Create a new repository:
   - Repository name: **minecraft-craft-companion** (or your choice)
   - Description: "Minecraft Craft Companion App"
   - Choose Public or Private
   - Do NOT initialize with README (your project already has one)
3. Click **Create repository**
4. On the next page, find the section "...or push an existing repository from the command line"
5. You will see commands like:
   ```
   git remote add origin https://github.com/YOUR-USERNAME/minecraft-craft-companion.git
   git branch -M main
   git push -u origin main
   ```
6. Copy these commands and ask someone to run them in your project folder

### Option C: Using Git Commands (If You Know Git)

```bash
# Initialize git (if not already done)
git init

# Add all files
git add .

# Create first commit
git commit -m "Initial commit"

# Create repository on GitHub first, then:
git remote add origin https://github.com/YOUR-USERNAME/your-repo-name.git
git branch -M main
git push -u origin main
```

**Important:** After uploading to GitHub, copy your repository URL. You will need it for Vercel.
Example: `https://github.com/YOUR-USERNAME/minecraft-craft-companion`

## Step 2: Install Vercel CLI (Optional)

```bash
npm install -g vercel
```

Or use the Vercel web dashboard (easier for first time).

## Step 3: Deploy to Vercel

### Option A: Using Vercel Dashboard (Easiest - Recommended)

1. Go to https://vercel.com and sign up/login
2. Click **Add New...** → **Project**
3. Click **Import Git Repository**
4. If this is your first time:
   - Click **Add GitHub Account**
   - Authorize Vercel to access your GitHub
5. Find your repository (e.g., "minecraft-craft-companion")
6. Click **Import**
7. Configure project:
   - **Framework Preset**: Other (or leave as detected)
   - **Root Directory**: ./  (leave as is)
   - **Build Command**: Leave empty
   - **Output Directory**: Leave empty
8. Click **Deploy**
9. Wait 1-2 minutes for deployment
10. Copy your deployment URL (e.g., `https://minecraft-craft-companion.vercel.app`)

### Option B: Using Vercel CLI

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

## Step 4: Add Environment Variables (IMPORTANT!)

This is the most important step - without this, your API will not work!

### In Vercel Dashboard:

1. Go to https://vercel.com/dashboard
2. Click on your project (e.g., "minecraft-craft-companion")
3. Click **Settings** tab at the top
4. Click **Environment Variables** in the left sidebar
5. Add this variable:
   - **Name**: `OPENAI_API_KEY`
   - **Value**: Your OpenAI API key (starts with `sk-...`)
   - **Environment**: Select all 3 checkboxes (Production, Preview, Development)
6. Click **Save**
7. **IMPORTANT**: Go back to the **Deployments** tab
8. Click the **...** (three dots) on your latest deployment
9. Click **Redeploy** → **Redeploy** (this applies the environment variable)

### Using Vercel CLI:

```bash
vercel env add OPENAI_API_KEY
```
Paste your OpenAI API key when prompted, then redeploy:
```bash
vercel --prod
```

## Step 5: Configure Your App in Vibecode

1. Open the Vibecode app on your phone
2. Tap the orange menu button
3. Go to **ENV** tab
4. Add a new environment variable:
   - **Variable Name**: `EXPO_PUBLIC_BACKEND_URL`
   - **Value**: Your Vercel URL (e.g., `https://minecraft-craft-companion.vercel.app`)
   - Make sure there is NO trailing slash at the end
5. Save the variable

The app will automatically reload and use your Vercel backend!

## Step 6: Test Everything

1. In your Minecraft Craft Companion app, try creating a new project
2. Enter a project name like "iron farm"
3. Select difficulty and edition
4. Tap "Start Project"
5. The app should now generate a real AI-powered guide using your Vercel backend!

If you see an error, check the Vercel logs:
- Go to https://vercel.com/dashboard
- Click your project
- Click **Logs** tab to see what went wrong

## Step 7: Monitor Your Backend

### View Deployment Status
- Go to https://vercel.com/dashboard
- Click your project
- See all deployments and their status

### View API Logs
- Click **Logs** tab to see real-time requests
- Click **Analytics** to see usage statistics
- Click **Speed Insights** to see performance

### View OpenAI Usage
- Go to https://platform.openai.com/usage
- Monitor your API usage and costs

## Quick Summary - All Steps in Order

1. **Upload to GitHub**
   - Create GitHub account
   - Upload your project (use GitHub Desktop for easiest method)

2. **Deploy to Vercel**
   - Create Vercel account
   - Import GitHub repository
   - Click Deploy

3. **Add Environment Variables**
   - Add `OPENAI_API_KEY` in Vercel Settings
   - Redeploy after adding the key

4. **Configure App**
   - Add `EXPO_PUBLIC_BACKEND_URL` in Vibecode ENV tab
   - Use your Vercel URL (e.g., `https://your-project.vercel.app`)

5. **Test**
   - Create a project in the app
   - Check if AI generation works

6. **Done!** Your app is now connected to the cloud backend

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
