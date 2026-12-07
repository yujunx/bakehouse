// Vercel serverless function: keeps a customer's cake picture so the WhatsApp message can link to it.
// POST { image: "data:image/jpeg;base64,..." }  ->  { url: "https://files.catbox.moe/abc123.jpg" }
// catbox.moe is a free host that needs no account and keeps files. Browsers cannot read its replies
// directly (no CORS), which is why the upload goes through here. whatsapp.js falls back to a 72-hour
// host when this function is not deployed.
const MAX_BYTES = 3 * 1024 * 1024;

module.exports = async function handler(req, res) {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'POST, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');
  if (req.method === 'OPTIONS') return res.status(204).end();
  if (req.method !== 'POST') return res.status(405).json({ error: 'Use POST' });

  let body = req.body;
  if (typeof body === 'string') {
    try { body = JSON.parse(body); } catch { body = {}; }
  }
  const match = /^data:image\/(jpeg|png|webp);base64,([A-Za-z0-9+/=]+)$/.exec(String(body?.image || ''));
  if (!match) return res.status(400).json({ error: 'Send a JPEG, PNG or WebP picture as a data URL' });
  const bytes = Buffer.from(match[2], 'base64');
  if (!bytes.length || bytes.length > MAX_BYTES) return res.status(413).json({ error: 'The picture must be under 3 MB' });

  try {
    const form = new FormData();
    form.append('reqtype', 'fileupload');
    form.append('fileToUpload', new Blob([bytes], { type: 'image/' + match[1] }), 'iimoo-cake.' + (match[1] === 'jpeg' ? 'jpg' : match[1]));
    const upstream = await fetch('https://catbox.moe/user/api.php', { method: 'POST', body: form });
    const url = (await upstream.text()).trim();
    if (!upstream.ok || !/^https:\/\//.test(url)) throw new Error(url.slice(0, 120) || 'returned ' + upstream.status);
    return res.status(200).json({ url });
  } catch (error) {
    return res.status(502).json({ error: 'Photo host: ' + error.message });
  }
};
