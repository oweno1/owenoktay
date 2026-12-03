// POST /api/views?page=/writing/some-post  -> adds one view and returns { views }
// GET  /api/views?page=/writing/some-post  -> returns { views } without counting
// Uses Upstash Redis over its REST API (no packages needed).
const URL = process.env.UPSTASH_REDIS_REST_URL || process.env.KV_REST_API_URL;
const TOKEN = process.env.UPSTASH_REDIS_REST_TOKEN || process.env.KV_REST_API_TOKEN;

export default async function handler(req, res) {
  const page = String(req.query.page || '/').toLowerCase().replace(/[^a-z0-9\/-]/g, '').replace(/\/+$/, '').slice(0, 96) || '/';
  const key = `views:${page}`;
  if (!URL || !TOKEN) return res.status(200).json({ views: null });
  const cmd = req.method === 'POST' ? `incr/${key}` : `get/${key}`;
  try {
    const r = await fetch(`${URL}/${cmd}`, { headers: { Authorization: `Bearer ${TOKEN}` } });
    const { result } = await r.json();
    res.setHeader('Cache-Control', 'no-store');
    res.status(200).json({ views: Number(result) || 0 });
  } catch {
    res.status(500).json({ error: 'Could not load views' });
  }
}
