// Vercel serverless function: forwards the cake prompt to an AI model so the API key stays on the server.
// Providers are tried in order, skipping any without a key:
//   1. ILMU (YTL AI Labs)  - ILMU_API_KEY, optional ILMU_MODEL (default ilmu-glm-5.3, the most accurate in our tests)
//   2. Google Gemini       - GEMINI_API_KEY, optional GEMINI_MODEL: one model or a comma-separated list tried in order
//                            (default: the free-tier models below)
// Set them in the Vercel project's Environment Variables.
const ROLES = new Set(['system', 'user', 'assistant']);
const GEMINI_MODELS = 'gemini-4-hydrogen,gemini-3.8-flash,gemini-3.5-flash-lite';

function providers() {
  const list = [];
  if (process.env.ILMU_API_KEY) list.push({
    name: 'ILMU', url: 'https://api.ilmu.ai/v1/chat/completions', key: process.env.ILMU_API_KEY,
    model: process.env.ILMU_MODEL || 'ilmu-glm-5.3', extra: { max_tokens: 1800 }
  });
  // Each free Gemini model has its own per-minute quota, so a busy or rate-limited model hands over to the next.
  if (process.env.GEMINI_API_KEY) for (const model of (process.env.GEMINI_MODEL || GEMINI_MODELS).split(',').map((m) => m.trim()).filter(Boolean)) list.push({
    name: 'Gemini', url: 'https://generativelanguage.googleapis.com/v1beta/openai/chat/completions', key: process.env.GEMINI_API_KEY,
    // Low reasoning keeps replies fast; turning a sentence into JSON needs little thinking.
    model, extra: { max_tokens: 6000, reasoning_effort: 'low', response_format: { type: 'json_object' } }
  });
  return list;
}

async function ask(provider, messages) {
  const upstream = await fetch(provider.url, {
    method: 'POST',
    headers: { Authorization: 'Bearer ' + provider.key, 'Content-Type': 'application/json' },
    body: JSON.stringify({ model: provider.model, messages, temperature: 0.2, ...provider.extra })
  });
  const data = await upstream.json().catch(() => ({}));
  const payload = Array.isArray(data) ? data[0] : data;
  if (!upstream.ok) throw new Error(provider.name + ' ' + provider.model + ': ' + (payload?.error?.message || 'returned ' + upstream.status).split('\n')[0]);
  const content = payload?.choices?.[0]?.message?.content || '';
  if (!content) throw new Error(provider.name + ' sent an empty reply');
  return { content, model: payload?.model || provider.model, provider: provider.name };
}

module.exports = async function handler(req, res) {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'POST, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');
  if (req.method === 'OPTIONS') return res.status(204).end();
  if (req.method !== 'POST') return res.status(405).json({ error: 'Use POST' });

  const list = providers();
  if (!list.length) return res.status(503).json({ error: 'No AI key is set (ILMU_API_KEY or GEMINI_API_KEY)' });

  let body = req.body;
  if (typeof body === 'string') {
    try { body = JSON.parse(body); } catch { body = {}; }
  }
  const messages = (Array.isArray(body?.messages) ? body.messages : [])
    .filter((m) => m && ROLES.has(m.role) && typeof m.content === 'string')
    .slice(0, 8)
    .map(({ role, content }) => ({ role, content }));
  const total = messages.reduce((sum, m) => sum + m.content.length, 0);
  if (!messages.length || total > 30000) return res.status(400).json({ error: 'Invalid messages' });

  const errors = [];
  for (const provider of list) {
    try {
      return res.status(200).json(await ask(provider, messages));
    } catch (error) {
      errors.push(error.message);
    }
  }
  return res.status(502).json({ error: errors.join(' · ') });
};
