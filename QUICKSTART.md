# 🚀 Quick Start: Deploy Your Backend in 5 Minutes

Follow these steps to get your app working with real AI content in TestFlight/App Store.

## What You Need

1. ✅ A Vercel account (sign up at https://vercel.com - it's free)
2. ✅ An OpenAI API key (get it at https://platform.openai.com/api-keys)

## Step-by-Step Deployment

### 1️⃣ Deploy to Vercel (2 minutes)

**Option A: One-Click Deploy (Easiest)**

1. Push this code to GitHub (if not already)
2. Go to https://vercel.com/new
3. Click "Import Git Repository"
4. Select your repository
5. Click **Deploy**
6. ✅ Done! Copy your deployment URL (e.g., `https://craft-companion-xyz.vercel.app`)

**Option B: Using Vercel CLI**

```bash
# Install Vercel CLI
npm install -g vercel

# Login
vercel login

# Deploy (run this in your project directory)
vercel

# Follow prompts, then copy your deployment URL
```

### 2️⃣ Add Your OpenAI API Key (1 minute)

1. Go to your Vercel project dashboard
2. Click **Settings** → **Environment Variables**
3. Add:
   - **Name**: `OPENAI_API_KEY`
   - **Value**: `sk-proj-...` (your OpenAI API key)
   - **Environments**: Check all three (Production, Preview, Development)
4. Click **Save**

### 3️⃣ Configure Your App (1 minute)

In Vibecode app → **ENV tab**, add:

```
EXPO_PUBLIC_BACKEND_URL=https://your-vercel-url.vercel.app
```

Replace `your-vercel-url.vercel.app` with the URL from Step 1.

### 4️⃣ Test It (1 minute)

1. Rebuild your app in TestFlight
2. Open the app
3. Try creating a project (e.g., "iron farm")
4. ✅ You should get real AI-generated instructions!

## Verify It's Working

Check the logs in your app (LOGS tab in Vibecode). You should see:

```
LOG  Using backend API for project generation
```

If you see this, congratulations! Your app is using the backend. 🎉

## What If It's Not Working?

### Check Vercel Logs

1. Go to your Vercel project
2. Click **Deployments** → Latest deployment → **View Function Logs**
3. Look for errors

### Common Issues

**"Server configuration error"**
- Make sure you added `OPENAI_API_KEY` in Vercel environment variables
- Redeploy: `vercel --prod`

**"Backend error: 404"**
- Check your `EXPO_PUBLIC_BACKEND_URL` is correct
- Make sure it ends with `.vercel.app` (no trailing slash)

**Still using fallback templates**
- Check the ENV variable is set in Vibecode
- Rebuild the app after setting ENV variables

## Cost Info

### Vercel (Free Tier)
- ✅ 100 GB bandwidth/month
- ✅ 100,000 requests/month
- ✅ Plenty for most apps

### OpenAI (Pay-as-you-go)
- ~$0.01-0.02 per request
- 1000 requests = ~$10-20
- You only pay for what you use

## Monitor Usage

**Vercel Dashboard**: See request count and function logs
**OpenAI Dashboard**: https://platform.openai.com/usage - Track API costs

## Need Help?

- Full details: See `DEPLOYMENT.md`
- Vercel docs: https://vercel.com/docs
- OpenAI docs: https://platform.openai.com/docs

---

**You're all set!** Your app now has full AI capabilities in production. 🎉
