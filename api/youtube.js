// api/youtube.js — Vercel serverless function
// Proxies YouTube Data API v3 searches so the key stays server-side.
//
// FREE quota: 10,000 units/day (each search = 100 units → 100 searches/day free)
// Get your free key: https://console.cloud.google.com
//   → New Project → APIs & Services → Enable "YouTube Data API v3" → Create Credentials → API Key
// Then add YOUTUBE_API_KEY as an Environment Variable in Vercel.

export default async function handler(req, res) {
  res.setHeader('Access-Control-Allow-Origin',  '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');
  if (req.method === 'OPTIONS') return res.status(200).end();

  const apiKey = process.env.YOUTUBE_API_KEY;
  if (!apiKey) {
    // Return empty so the UI shows the fallback YouTube search link gracefully
    return res.status(200).json({ items: [] });
  }

  const q = req.query.q || '';
  if (!q) return res.status(400).json({ error: 'Missing query param q' });

  try {
    const url = new URL('https://www.googleapis.com/youtube/v3/search');
    url.searchParams.set('part',       'snippet');
    url.searchParams.set('q',          q);
    url.searchParams.set('type',       'video');
    url.searchParams.set('maxResults', '3');
    url.searchParams.set('order',      'viewCount');
    url.searchParams.set('relevanceLanguage', 'en');
    url.searchParams.set('key',        apiKey);

    const upstream = await fetch(url.toString());
    const data     = await upstream.json();

    if (!upstream.ok) {
      console.error('YouTube API error:', data);
      return res.status(200).json({ items: [] }); // fail gracefully
    }

    return res.status(200).json(data);
  } catch (err) {
    console.error('YouTube proxy error:', err);
    return res.status(200).json({ items: [] });
  }
}
