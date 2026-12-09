// "Find the place" for the Vercel site.
// The app sends the reel's link, caption and (optional) screenshot. Claude reads
// them and replies with the place as JSON. The prompt is built here, on the
// server, so the public site can't be used to send any other request on the key.
// The key lives in Vercel › Settings › Environment Variables (ANTHROPIC_API_KEY),
// never in the code. GEOAPIFY_API_KEY is optional: if set, it corrects coordinates.

const LIMIT = Number(process.env.FIND_LIMIT_PER_HOUR || 30); // AI lookups per hour per visitor
const hits = new Map(); // ip -> [timestamps]; per server instance, a light guard against draining credit

const json = (body, status = 200) =>
  new Response(JSON.stringify(body), { status, headers: { 'content-type': 'application/json', 'cache-control': 'no-store' } });
const s = (v, n) => String(v ?? '').slice(0, n);

function allowed(ip) {
  const now = Date.now(), hour = 3600e3;
  const list = (hits.get(ip) || []).filter(t => now - t < hour);
  if (list.length >= LIMIT) { hits.set(ip, list); return false; }
  list.push(now); hits.set(ip, list);
  if (hits.size > 5000) for (const [k, v] of hits) if (!v.length || now - v[v.length - 1] > hour) hits.delete(k);
  return true;
}

// The first parseable {...} in the reply (the model sometimes adds a sentence or a code fence).
function firstJson(t) {
  for (let i = t.indexOf('{'); i !== -1; i = t.indexOf('{', i + 1)) {
    let depth = 0, str = false, esc = false;
    for (let j = i; j < t.length; j++) {
      const c = t[j];
      if (str) { if (esc) esc = false; else if (c === '\\') esc = true; else if (c === '"') str = false; continue; }
      if (c === '"') str = true; else if (c === '{') depth++; else if (c === '}' && --depth === 0) {
        try { return JSON.parse(t.slice(i, j + 1)); } catch { break; }
      }
    }
  }
  return null;
}

const buildPrompt = ({ link, cap, city, country, img }) => `You identify the real-world place a short travel video (TikTok/Instagram reel) is about. The user is travelling in ${city || 'an unknown city'}, ${country || ''}, but the reel may be about anywhere.
Video link: ${link || '(none)'}
Caption: ${cap || '(not given)'}
${img ? 'A screenshot of the reel is attached: read any place name, location tag, sign, caption or text on screen.' : ''}
Use every clue you have: the account name or words in the link, the caption, and the screenshot.
Return ONLY a JSON object: {"found":true|false,"name":"short place name","area":"neighbourhood","city":"city","country":"country name in English","lat":number,"lng":number,"category":"temple|shrine|tower|food|cafe|sweets|crossing|shop|bar|park|view","sector":"food|sights|shopping|cafes|nightlife","open":"HH:MM or null","close":"HH:MM or null","always_open":true|false,"famous_landmark":true|false,"confidence":"high|medium|low"}
Use your best knowledge of the real coordinates and usual opening hours; use null for hours you don't know. If only a neighbourhood is named, use its centre with confidence "low". If you cannot tell, return {"found":false}.`;

const dist = (a, b, c, d) => {
  const R = 6371000, r = Math.PI / 180, x = Math.sin((c - a) * r / 2) ** 2 + Math.cos(a * r) * Math.cos(c * r) * Math.sin((d - b) * r / 2) ** 2;
  return 2 * R * Math.asin(Math.sqrt(x));
};

// Optional: Geoapify corrects Claude's coordinates when it's confident and nearby.
async function refine(r) {
  const K = process.env.GEOAPIFY_API_KEY;
  if (!K) return r;
  const has = r.lat !== null && r.lng !== null && isFinite(+r.lat) && isFinite(+r.lng);
  try {
    const u = new URL('https://api.geoapify.com/v1/geocode/search');
    u.searchParams.set('text', [r.name, r.area, r.city, r.country].filter(Boolean).join(', ').slice(0, 200));
    u.searchParams.set('format', 'json'); u.searchParams.set('limit', '1'); u.searchParams.set('apiKey', K);
    if (has) u.searchParams.set('bias', `proximity:${+r.lng},${+r.lat}`);
    const res = await fetch(u, { signal: AbortSignal.timeout(3000) });
    if (!res.ok) return r;
    const g = ((await res.json()).results || [])[0];
    const conf = g && g.rank && g.rank.confidence;
    if (!g || !(conf >= 0.5) || !isFinite(g.lat) || !isFinite(g.lon)) return r;
    if (has && dist(+r.lat, +r.lng, g.lat, g.lon) > 25000) return r; // picked somewhere else: keep Claude's guess
    return { ...r, lat: g.lat, lng: g.lon, area: r.area || g.suburb || g.district || '', city: r.city || g.city || '',
      country: r.country || g.country || '', confidence: has ? r.confidence : 'medium' };
  } catch { return r; }
}

// The app checks this to see whether the place finder is switched on.
export function GET() {
  return json({ ready: !!process.env.ANTHROPIC_API_KEY });
}

export async function POST(request) {
  const KEY = process.env.ANTHROPIC_API_KEY;
  if (!KEY) return json({ error: 'The place finder isn’t set up yet', code: 'unavailable' }, 503);
  let b;
  try { b = await request.json(); } catch { return json({ error: 'Bad JSON' }, 400); }
  const link = s(b.link, 400), cap = s(b.caption, 800), city = s(b.city, 60), country = s(b.country, 60);
  const img = b.image && /^image\/(jpeg|png|webp|gif)$/.test(b.image.media_type) && typeof b.image.data === 'string' && b.image.data.length < 4e6 ? b.image : null;
  if (!link && !cap && !img) return json({ error: 'Nothing to look up' }, 400);

  const ip = (request.headers.get('x-forwarded-for') || '').split(',')[0].trim() || 'unknown';
  if (!allowed(ip)) return json({ error: 'Too many lookups, try again later', code: 'rate_limited' }, 429);

  const content = [];
  if (img) content.push({ type: 'image', source: { type: 'base64', media_type: img.media_type, data: img.data } });
  content.push({ type: 'text', text: buildPrompt({ link, cap, city, country, img }) });
  let r;
  try {
    const res = await fetch('https://api.anthropic.com/v1/messages', {
      method: 'POST', signal: AbortSignal.timeout(15000),
      headers: { 'x-api-key': KEY, 'anthropic-version': '2023-06-01', 'content-type': 'application/json' },
      body: JSON.stringify({ model: process.env.ANTHROPIC_MODEL || 'claude-haiku-5-5', max_tokens: 500, messages: [{ role: 'user', content }] }),
    });
    if (res.status === 429 || res.status === 529) return json({ error: 'The AI is busy', code: 'rate_limited' }, 429);
    if (!res.ok) { console.error('anthropic', res.status, (await res.text()).slice(0, 300)); return json({ error: 'AI error', code: 'upstream' }, 502); }
    const t = ((await res.json()).content || []).filter(x => x.type === 'text').map(x => x.text).join('');
    r = firstJson(t) || { found: false };
  } catch (e) {
    if (e && (e.name === 'TimeoutError' || e.name === 'AbortError')) return json({ error: 'Took too long', code: 'timeout' }, 504);
    console.error('find failed', e && e.message);
    return json({ error: 'AI error', code: 'upstream' }, 502);
  }
  if (r && r.found) r = await refine(r);
  return json({ result: r });
}
