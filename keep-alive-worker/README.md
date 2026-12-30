# IELTS Backend Keep-Alive Worker (100% Free)

Pings `https://ielts-mastery-backend.onrender.com/api/ping` every **10 minutes** using a Cloudflare Workers Cron Trigger:

- **Cost:** `$0/month` (no credit card required).
- **Usage:** `144` requests/day out of `100,000` free requests/day (`0.14%`).
- **Neon DB:** Stays asleep because `/api/ping` runs zero database queries.
- **Render Free:** Stays awake 24/7 inside `750` free hrs/month.

## One-Time Deploy (2 Minutes)

```powershell
cd keep-alive-worker
npx wrangler login
npx wrangler deploy
```

1. `npx wrangler login` opens Cloudflare in your browser (create a free account if you don't have one).
2. `npx wrangler deploy` deploys the worker and activates the `*/10 * * * *` cron immediately.
3. Open the printed `https://ielts-backend-keep-alive.<your-subdomain>.workers.dev` URL to test a live ping right away.
