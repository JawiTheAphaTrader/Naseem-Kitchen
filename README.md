# 🫕 Naseem Kitchen

A stunning, fully **free** recipe web app with:
- 🌅 Animated slideshow background with vibrant food photography
- 🍕 Floating food emoji particles
- 📋 Full recipes from **TheMealDB** (free, no key needed)
- 📖 Historical origins from **Wikipedia** (free, no key needed)
- 🎬 Top YouTube tutorials via **YouTube Data API v3** (free tier: 10,000 units/day)
- 🎥 Built-in video player

**Zero paid APIs. Zero subscriptions.**

---

## File Structure

```
naseem-kitchen/
├── index.html        ← Main page
├── style.css         ← All styles + animations
├── app.js            ← Frontend logic (TheMealDB + Wikipedia + YouTube calls)
├── api/
│   └── youtube.js    ← Vercel serverless proxy (keeps YouTube key server-side)
├── vercel.json       ← Vercel routing
├── .gitignore
└── README.md
```

---

## 🚀 Deploy in 3 Steps

### Step 1 — Get a FREE YouTube API Key (5 minutes)

1. Go to https://console.cloud.google.com
2. Create a new project (e.g. "naseem-kitchen")
3. Go to **APIs & Services → Library**
4. Search for **"YouTube Data API v3"** and click **Enable**
5. Go to **APIs & Services → Credentials → Create Credentials → API Key**
6. Copy the key — you'll need it in Step 3

> **Free quota:** 10,000 units/day. Each search costs 100 units = **100 recipe searches per day, free.**
> The app works without a YouTube key too — it just shows a link to search YouTube directly.

---

### Step 2 — Push to GitHub

```bash
cd naseem-kitchen
git init
git add .
git commit -m "Initial commit – Naseem Kitchen"
git branch -M main
git remote add origin https://github.com/YOUR_USERNAME/naseem-kitchen.git
git push -u origin main
```

---

### Step 3 — Deploy on Vercel

1. Go to https://vercel.com → **Add New Project**
2. Import your `naseem-kitchen` GitHub repository
3. Before clicking Deploy, open **Environment Variables** and add:

| Variable Name      | Value                     |
|--------------------|---------------------------|
| `YOUTUBE_API_KEY`  | `AIza...your key here...` |

4. Click **Deploy** 🎉

Your app goes live at `https://naseem-kitchen.vercel.app` (or your custom domain).

---

## Running Locally

```bash
npm install -g vercel    # one-time
vercel dev               # starts local dev server with the API proxy working
```

Or just open `index.html` in a browser — recipes and history work immediately.
YouTube videos will show a "search directly" link unless the proxy is running.

---

## APIs Used (all free)

| API | What it provides | Cost |
|-----|-----------------|------|
| [TheMealDB](https://www.themealdb.com/api.php) | Full recipes, ingredients, instructions, dish photos | Free, no key |
| [Wikipedia REST API](https://en.wikipedia.org/api/rest_v1/) | Historical origins & cultural context | Free, no key |
| [YouTube Data API v3](https://developers.google.com/youtube/v3) | Top tutorial videos | Free (10k units/day) |
| [Unsplash](https://unsplash.com) | Background food photography | Free (hotlink) |
