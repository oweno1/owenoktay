// POST /api/subscribe  { email }  -> adds the email to your Buttondown list
// through Buttondown's public signup form, so no API key is needed.
// Buttondown then sends the new subscriber a confirmation email.
const BUTTONDOWN_USERNAME = 'owenoktay';

export default async function handler(req, res) {
  if (req.method !== 'POST') return res.status(405).json({ error: 'Method not allowed' });
  const email = String((req.body && req.body.email) || '').trim();
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return res.status(400).json({ error: 'That email doesn’t look right.' });
  try {
    const r = await fetch(`https://buttondown.com/api/emails/embed-subscribe/${BUTTONDOWN_USERNAME}`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
      body: new URLSearchParams({ email, embed: '1' }),
      redirect: 'manual'
    });
    if (r.status < 400) return res.status(200).json({ ok: true });
    if (r.status === 400) return res.status(400).json({ error: 'That email couldn’t be added. Try another.' });
    return res.status(502).json({ error: 'Something went wrong. Try again.' });
  } catch {
    return res.status(500).json({ error: 'Something went wrong. Try again.' });
  }
}
