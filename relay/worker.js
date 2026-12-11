// Ghost Plate relay: the app's AI. Passes recipe requests to Google Gemini, with a daily cap.
// The Gemini key is NOT in this file. Add it in Cloudflare as a secret named GEMINI_KEY.
//
// Settings (Cloudflare > your worker > Settings > Variables and secrets):
//   GEMINI_KEY       secret, required. Your Google AI Studio key.
//   ALLOWED_ORIGINS  optional. Comma separated. Default: the website plus the iPhone and Android app
//   DAILY_CAP        optional. Most answers per day for everyone together. Default: 150
//   MODEL            optional. A Gemini model name. Default: newest Flash model the key can use.
// Optional KV binding named LIMITS turns on the daily cap. Without it there is no cap.

const MAX_PROMPT = 30000;          // characters
const MAX_IMAGE = 3_000_000;       // characters of base64
let modelCache = null;

function cors(origin) {
  return {
    'Access-Control-Allow-Origin': origin,
    'Access-Control-Allow-Methods': 'POST, OPTIONS',
    'Access-Control-Allow-Headers': 'Content-Type',
    'Access-Control-Max-Age': '86400',
    'Vary': 'Origin',
  };
}
const json = (body, status, headers) => new Response(JSON.stringify(body), { status, headers: { ...headers, 'Content-Type': 'application/json' } });

async function pickModel(env) {
  if (env.MODEL) return env.MODEL;
  if (modelCache && modelCache.until > Date.now()) return modelCache.name;
  const r = await fetch('https://generativelanguage.googleapis.com/v1beta/models?pageSize=200', { headers: { 'x-goog-api-key': env.GEMINI_KEY } });
  if (!r.ok) throw new Error('model list ' + r.status);
  const data = await r.json();
  const names = (data.models || [])
    .filter(m => (m.supportedGenerationMethods || []).includes('generateContent'))
    .map(m => m.name.replace(/^models\//, ''))
    .filter(n => /^gemini-[\d.]+-flash$/.test(n) || /^gemini-[\d.]+-flash-latest$/.test(n) || n === 'gemini-flash-latest');
  if (!names.length) throw new Error('no flash model available for this key');
  const ver = n => parseFloat((n.match(/gemini-([\d.]+)/) || [0, 0])[1]);
  names.sort((a, b) => ver(b) - ver(a) || a.length - b.length);
  modelCache = { name: names[0], until: Date.now() + 6 * 3600 * 1000 };
  return names[0];
}

async function underCap(env) {
  if (!env.LIMITS) return true;
  const cap = parseInt(env.DAILY_CAP || '150', 10);
  const key = 'day:' + new Date().toISOString().slice(0, 10);
  const used = parseInt((await env.LIMITS.get(key)) || '0', 10);
  if (used >= cap) return false;
  await env.LIMITS.put(key, String(used + 1), { expirationTtl: 2 * 86400 });
  return true;
}

export default {
  async fetch(request, env) {
    const allowed = (env.ALLOWED_ORIGINS || 'https://danielbrown3108.github.io,capacitor://localhost,https://localhost').split(',').map(s => s.trim()).filter(Boolean);
    const origin = request.headers.get('Origin') || '';
    if (!allowed.includes(origin)) return new Response('Not allowed', { status: 403 });
    const headers = cors(origin);
    if (request.method === 'OPTIONS') return new Response(null, { status: 204, headers });
    if (request.method !== 'POST') return json({ error: 'POST only' }, 405, headers);
    if (!env.GEMINI_KEY) return json({ error: 'relay not set up' }, 503, headers);

    let body;
    try { body = await request.json(); } catch { return json({ error: 'bad request' }, 400, headers); }
    const prompt = typeof body.prompt === 'string' ? body.prompt : '';
    const image = typeof body.image === 'string' ? body.image : '';
    if (!prompt || prompt.length > MAX_PROMPT || image.length > MAX_IMAGE) return json({ error: 'bad request' }, 400, headers);
    if (!(await underCap(env))) return json({ error: 'daily limit reached' }, 429, headers);

    const parts = [{ text: prompt }];
    const m = image.match(/^data:(image\/(?:jpeg|png|webp));base64,([A-Za-z0-9+/=]+)$/);
    if (m) parts.push({ inline_data: { mime_type: m[1], data: m[2] } });

    try {
      const model = await pickModel(env);
      const r = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(model)}:generateContent`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'x-goog-api-key': env.GEMINI_KEY },
        body: JSON.stringify({ contents: [{ role: 'user', parts }], generationConfig: { maxOutputTokens: 8192, responseMimeType: 'application/json' } }),
      });
      if (r.status === 429) return json({ error: 'daily limit reached' }, 429, headers);
      if (r.status === 404) modelCache = null;
      if (!r.ok) return json({ error: 'ai error ' + r.status }, 502, headers);
      const data = await r.json();
      const text = (data.candidates?.[0]?.content?.parts || []).map(p => p.text || '').join('');
      if (!text) return json({ error: 'empty answer' }, 502, headers);
      return json({ text, model }, 200, headers);
    } catch (e) {
      return json({ error: 'relay error' }, 502, headers);
    }
  },
};
