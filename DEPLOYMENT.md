# Free Live Deployment Guide (iPhone 15 Pro Max Ready)

You can deploy the entire **Next.js + Java Spring Boot + PostgreSQL** stack **100% free** using:
- **Database**: [Neon](https://neon.tech) Free Serverless PostgreSQL *(no need to switch to MongoDB — PostgreSQL runs free forever with generous storage and instant JDBC/URI connection!)*
- **Backend (Java 21 Spring Boot)**: [Render](https://render.com) Free Docker Web Service (blueprint included in `render.yaml`)
- **Frontend (Next.js 15 + 12 offline BBC MP3s)**: [Vercel](https://vercel.com) Free Hobby Plan (with iOS Safari byte-range headers in `frontend/vercel.json`)

---

## Step 1 — Push this repo to GitHub
```bash
git init
git add .
git commit -m "Initial IELTS Band 8+ Mastery platform"
git branch -M main
git remote add origin https://github.com/<your-username>/ielts-band8-mastery.git
git push -u origin main
```

## Step 2 — Free PostgreSQL on Neon
1. Create a free project on [neon.tech](https://neon.tech) (`ielts_mastery`).
2. Copy the **Connection String** (starts with `postgresql://...`).
   *Our `DataSourceConfig.java` automatically parses `postgresql://` and `postgres://` URLs with SSL!*

## Step 3 — Deploy Java Backend on Render (Free)
1. Sign in to [render.com](https://render.com) → **New → Blueprint** → pick your GitHub repo (uses `render.yaml`).
2. Paste your Neon connection string into `DATABASE_URL`.
3. *(Optional)* Add `GEMINI_API_KEY` or `OPENAI_API_KEY` if you want LLM-powered responses in **Coach Aria** (it already works 100% free offline without any API key!).
4. Deploy and copy your live backend URL, e.g. `https://ielts-mastery-backend.onrender.com`.
5. On first boot, `DataSeeder.java` automatically seeds all **128 tests, 47 sprint tasks, 40 Band 8+ vocab words, and Coach Aria**.

## Step 4 — Deploy Next.js Frontend on Vercel (Free)
1. Go to [vercel.com](https://vercel.com) → **Add New Project** → import your GitHub repo.
2. Set **Root Directory** to `frontend`.
3. Add Environment Variable:
   - `NEXT_PUBLIC_API_URL` = `https://ielts-mastery-backend.onrender.com` (no trailing slash).
4. Click **Deploy**.

## Step 5 — Install on iPhone 15 Pro Max
1. Open your Vercel URL in **Safari** on your iPhone 15 Pro Max.
2. Tap **Share → Add to Home Screen**.
3. Launch **IELTS 8+** for full-screen Dynamic Island-safe navigation and real BBC audio playback!

> **Tip:** Render's free tier sleeps after 15 minutes of inactivity (~30s wake-up on the first open). Keeping the app open or tapping Retry once wakes it right up.
