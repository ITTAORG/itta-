// "Find the place" for the Vercel site.
// 1. We open the reel ourselves (TikTok / Instagram) and read what they share publicly:
//    the caption, the creator, the location tag if there is one, and the cover image.
// 2. Claude reads all of that (plus anything the person typed or attached) and names the place.
// 3. Geoapify pins the exact spot.
// The prompt is built here, on the server, so the public site can't be used for anything else.
// Keys live in Vercel › Settings › Environment Variables: ANTHROPIC_API_KEY (required),
// GEOAPIFY_API_KEY (optional but much better pins), ANTHROPIC_MODEL (optional).

const LIMIT = Number(process.env.FIND_LIMIT_PER_HOUR || 30); // AI lookups per hour per visitor
const MODEL = process.env.ANTHROPIC_MODEL || 'claude-sonnet-5-5';
const hits = new Map(); // ip -> [timestamps]; per server instance, a light guard against draining credit
const UA = 'Mozilla/5.0 (iPhone; CPU iPhone OS 17_5 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.5 Mobile/15E148 Safari/604.1';
const REEL_HOST = /(^|\.)(tiktok\.com|instagram\.com)$/i;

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

/* ---------- reading the reel ---------- */
const decode = t => String(t || '').replace(/&amp;/g, '&').replace(/&quot;/g, '"').replace(/&#39;|&#x27;/g, "'").replace(/&lt;/g, '<').replace(/&gt;/g, '>')
  .replace(/&#(\d+);/g, (_, n) => String.fromCodePoint(+n)).replace(/&#x([0-9a-f]+);/gi, (_, n) => String.fromCodePoint(parseInt(n, 16)));
const meta = (html, prop) => {
  const m = html.match(new RegExp(`<meta[^>]+(?:property|name)=["']${prop}["'][^>]*content=["']([^"']*)["']`, 'i'))
    || html.match(new RegExp(`<meta[^>]+content=["']([^"']*)["'][^>]*(?:property|name)=["']${prop}["']`, 'i'));
  return m ? decode(m[1]).trim() : '';
};
const safeUrl = u => { try { const x = new URL(u); return x.protocol === 'https:' ? x : null; } catch { return null; } };

async function get(url, ms, accept) {
  return fetch(url, { redirect: 'follow', signal: AbortSignal.timeout(ms),
    headers: { 'user-agent': UA, 'accept-language': 'en-US,en;q=0.9,ja;q=0.8', accept: accept || 'text/html,application/json;q=0.9,*/*;q=0.8' } });
}

// TikTok keeps the video's details (including the location tag, "poi") in a JSON script in the page.
function tiktokFromPage(html) {
  const out = {};
  const m = html.match(/<script[^>]+id="__UNIVERSAL_DATA_FOR_REHYDRATION__"[^>]*>([\s\S]*?)<\/script>/) || html.match(/<script[^>]+id="SIGI_STATE"[^>]*>([\s\S]*?)<\/script>/);
  let item = null;
  if (m) {
    try {
      const data = JSON.parse(m[1]);
      const stack = [data];
      while (stack.length && !item) { const o = stack.pop(); if (!o || typeof o !== 'object') continue;
        if (o.itemStruct) item = o.itemStruct; else if (o.ItemModule) item = Object.values(o.ItemModule)[0];
        else for (const v of Object.values(o)) if (v && typeof v === 'object') stack.push(v); }
    } catch {}
  }
  if (item) {
    out.caption = s(item.desc, 1000);
    out.author = s(item.author?.uniqueId || item.author, 60);
    const poi = item.poi || item.poiInfo;
    if (poi && (poi.name || poi.poiName)) {
      out.locationTag = s(poi.name || poi.poiName, 120);
      out.locationAddress = s([poi.address, poi.city, poi.province, poi.country].filter(Boolean).join(', '), 200);
    }
    if (item.locationCreated) out.postedFrom = s(item.locationCreated, 10);
    out.cover = item.video?.cover || item.video?.originCover || item.video?.dynamicCover || '';
  } else {
    // Older page shapes: just look for a POI name anywhere.
    const p = html.match(/"poi(?:Info)?":\{[^{}]*?"(?:name|poiName)":"([^"]{2,120})"/);
    if (p) out.locationTag = decode(JSON.parse(`"${p[1]}"`));
  }
  return out;
}

async function readReel(link) {
  const u = safeUrl(link);
  if (!u || !REEL_HOST.test(u.hostname)) return null;
  const out = { site: /tiktok/i.test(u.hostname) ? 'TikTok' : 'Instagram' };
  // Open the link (short links like vm.tiktok.com redirect to the full video address).
  let html = '', finalUrl = u.href;
  try {
    const r = await get(u.href, 5000);
    finalUrl = r.url || finalUrl;
    if (safeUrl(finalUrl) && REEL_HOST.test(new URL(finalUrl).hostname)) html = (await r.text()).slice(0, 3e6);
  } catch {}
  if (out.site === 'TikTok') {
    const fromPage = html ? tiktokFromPage(html) : {};
    Object.assign(out, fromPage);
    // TikTok's public oEmbed: caption, creator and cover, without signing in.
    if (!out.caption || !out.cover) {
      try {
        const r = await get('https://www.tiktok.com/oembed?url=' + encodeURIComponent(finalUrl), 4000, 'application/json');
        if (r.ok) { const j = await r.json(); out.caption ||= s(j.title, 1000); out.author ||= s(j.author_unique_id || j.author_name, 60); out.cover ||= j.thumbnail_url || ''; }
      } catch {}
    }
  } else {
    // Instagram: the "captioned" embed page is public and includes the caption and sometimes the location.
    const code = (finalUrl.match(/\/(?:p|reel|reels|tv)\/([A-Za-z0-9_-]+)/) || [])[1];
    let emb = '';
    if (code) { try { const r = await get(`https://www.instagram.com/p/${code}/embed/captioned/`, 4000); if (r.ok) emb = (await r.text()).slice(0, 2e6); } catch {} }
    const cap = emb.match(/<div class="Caption"[^>]*>([\s\S]*?)<div class="CaptionComments"/i);
    if (cap) out.caption = s(decode(cap[1].replace(/<br\s*\/?>/gi, '\n').replace(/<[^>]+>/g, ' ')).replace(/\s+/g, ' ').trim(), 1000);
    const loc = emb.match(/"location":\{[^{}]*?"name":"([^"]{2,120})"/) || html.match(/"location":\{[^{}]*?"name":"([^"]{2,120})"/);
    if (loc) { try { out.locationTag = JSON.parse(`"${loc[1]}"`); } catch { out.locationTag = loc[1]; } }
    out.caption ||= s(meta(html, 'og:description') || meta(html, 'description'), 1000);
    out.author ||= s((meta(html, 'og:title').match(/@?([A-Za-z0-9._]+)\)?\s+on Instagram/) || [])[1], 60);
    out.cover = meta(html, 'og:image') || (emb.match(/class="EmbeddedMediaImage"[^>]+src="([^"]+)"/) || [])[1] || '';
    if (out.cover) out.cover = decode(out.cover);
  }
  out.cover = safeUrl(out.cover) ? out.cover : '';
  return out;
}

// Download the cover so Claude can read text and signs in it.
async function coverImage(url) {
  if (!safeUrl(url)) return null;
  try {
    const r = await get(url, 4000, 'image/*');
    const type = (r.headers.get('content-type') || '').split(';')[0].trim();
    if (!r.ok || !/^image\/(jpeg|png|webp|gif)$/.test(type)) return null;
    const buf = Buffer.from(await r.arrayBuffer());
    if (buf.length > 3.5e6) return null;
    return { media_type: type, data: buf.toString('base64') };
  } catch { return null; }
}

/* ---------- asking Claude ---------- */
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

const buildPrompt = ({ link, cap, city, country, reel, shot, cover }) => `You identify the real-world places a short travel video (TikTok / Instagram reel) is about, so a tourist can save them on a map.
The tourist is travelling in ${city || 'an unknown city'}${country ? ', ' + country : ''}. The reel is probably about somewhere there, but it may be about anywhere.

What we know about the reel:
- Link: ${link || '(none)'}
${reel ? `- Read from ${reel.site}:
  - Location tag added by the creator: ${reel.locationTag ? `${reel.locationTag}${reel.locationAddress ? ' (' + reel.locationAddress + ')' : ''}` : '(none)'}
  - Caption: ${reel.caption || '(none)'}
  - Creator: ${reel.author ? '@' + reel.author : '(unknown)'}` : '- We could not open the reel.'}
- Notes the tourist typed: ${cap || '(none)'}
${cover ? '- Image 1 is the reel\'s cover. Read any shop name, sign, menu, caption text or landmark in it.' : ''}
${shot ? `- Image ${cover ? 2 : 1} is a screenshot the tourist took of the reel. Read any place name, location tag, sign or on-screen text.` : ''}

How to decide:
1. A creator's location tag is the strongest clue. Use it unless it is clearly just a city or country name.
2. Then a shop or place name in the caption, hashtags (often Japanese, e.g. #渋谷カフェ = Shibuya cafe) or on-screen text.
3. Food or travel accounts often name the shop in 【brackets】 or after 📍. Use the shop's real name, not the dish.
4. Many reels feature several places ("5 cafés in Shibuya", a food crawl, a day plan). List every place the reel actually features, in the order they appear, up to 10. Skip places it only passes through or mentions in passing (the station it starts from, "near Shibuya"). If it is about one place, list just that one.
5. Give the place's real coordinates from your knowledge. If you only know the neighbourhood, use its centre and say confidence "low".
6. Do not invent a place. Only list places the clues point to. If they don't point to any specific place, return {"found":false}.

Return ONLY a JSON object, no other text:
{"found":true,"places":[{"name":"place name as a tourist would search it (English or romaji, keep the brand spelling)","local_name":"name in the local language if different, else null","area":"neighbourhood","city":"city","country":"country in English","lat":number,"lng":number,"category":"temple|shrine|tower|food|cafe|sweets|crossing|shop|bar|park|view","sector":"food|sights|shopping|cafes|nightlife","open":"HH:MM or null","close":"HH:MM or null","always_open":true|false,"famous_landmark":true|false,"confidence":"high|medium|low","clue":"which clue identified it, in a few words"}]}`;

const SEARCH_NOTE = `

The clues above didn't clearly name the place or places. Use web search: search the caption's key words (a shop type + area + dish or feature, in Japanese if the caption is Japanese), and the creator's name with the area. Food and café sites (Tabelog, Hot Pepper, Retty, hamoni, Google Maps listings) often name the shop a viral video is about. Only include a place if a search result clearly matches the reel's details. Then reply with the same JSON object only.`;

async function ask(KEY, content, search, ms) {
  const body = { model: MODEL, max_tokens: search ? 3000 : 2000, messages: [{ role: 'user', content }] };
  if (search) body.tools = [{ type: 'web_search_20250305', name: 'web_search', max_uses: 3 }];
  const res = await fetch('https://api.anthropic.com/v1/messages', {
    method: 'POST', signal: AbortSignal.timeout(ms),
    headers: { 'x-api-key': KEY, 'anthropic-version': '2023-06-01', 'content-type': 'application/json' },
    body: JSON.stringify(body),
  });
  if (res.status === 429 || res.status === 529) throw { code: 'rate_limited' };
  if (!res.ok) { console.error('anthropic', res.status, (await res.text()).slice(0, 300)); throw { code: 'upstream' }; }
  const out = (await res.json()).content || [];
  // With search, the answer is the text after the last search result.
  let last = -1; out.forEach((b, i) => { if (b.type === 'web_search_tool_result') last = i; });
  const t = out.slice(last + 1).filter(x => x.type === 'text').map(x => x.text).join('');
  return firstJson(t) || firstJson(out.filter(x => x.type === 'text').map(x => x.text).join('')) || { found: false };
}

const dist = (a, b, c, d) => {
  const R = 6371000, r = Math.PI / 180, x = Math.sin((c - a) * r / 2) ** 2 + Math.cos(a * r) * Math.cos(c * r) * Math.sin((d - b) * r / 2) ** 2;
  return 2 * R * Math.asin(Math.sqrt(x));
};

// Geoapify pins the exact spot: try the place name (and local name), near Claude's guess.
async function refine(r) {
  const K = process.env.GEOAPIFY_API_KEY;
  if (!K) return r;
  const has = r.lat !== null && r.lng !== null && isFinite(+r.lat) && isFinite(+r.lng);
  const tries = [[r.name, r.area, r.city, r.country], [r.local_name, r.city, r.country]].map(a => a.filter(Boolean).join(', ')).filter((q, i, a) => q && a.indexOf(q) === i);
  for (const q of tries) {
    try {
      const u = new URL('https://api.geoapify.com/v1/geocode/search');
      u.searchParams.set('text', q.slice(0, 200)); u.searchParams.set('format', 'json'); u.searchParams.set('limit', '1'); u.searchParams.set('apiKey', K);
      if (has) u.searchParams.set('bias', `proximity:${+r.lng},${+r.lat}`);
      const res = await fetch(u, { signal: AbortSignal.timeout(3000) });
      if (!res.ok) continue;
      const g = ((await res.json()).results || [])[0];
      const conf = g && g.rank && g.rank.confidence;
      // Only accept a real place match (not just "a street" or "the city"), close to Claude's guess.
      if (!g || !(conf >= 0.6) || !isFinite(g.lat) || !isFinite(g.lon) || /^(city|county|state|country|postcode)$/.test(g.result_type || '')) continue;
      if (has && dist(+r.lat, +r.lng, g.lat, g.lon) > 3000) continue;
      return { ...r, lat: g.lat, lng: g.lon, area: r.area || g.suburb || g.district || '', city: r.city || g.city || '',
        country: r.country || g.country || '', confidence: has && r.confidence === 'high' ? 'high' : 'medium', pinned: true };
    } catch {}
  }
  return r;
}

// One shape for the app: the first place at the top level (older app versions read that), plus places[] (up to 10).
function norm(r) {
  if (!r || !r.found) return { found: false };
  const list = (Array.isArray(r.places) && r.places.length ? r.places : [r]).filter(p => p && p.name).slice(0, 10);
  return list.length ? { found: true, places: list } : { found: false };
}
const allLow = r => !r.found || r.places.every(p => p.confidence === 'low');

async function find({ link, cap, city, country, img }) {
  const KEY = process.env.ANTHROPIC_API_KEY;
  const reel = link ? await readReel(link) : null;
  const cover = reel && reel.cover ? await coverImage(reel.cover) : null;
  const content = [];
  if (cover) content.push({ type: 'image', source: { type: 'base64', ...cover } });
  if (img) content.push({ type: 'image', source: { type: 'base64', media_type: img.media_type, data: img.data } });
  content.push({ type: 'text', text: buildPrompt({ link, cap, city, country, reel, shot: !!img, cover: !!cover }) });
  let r = norm(await ask(KEY, content, false, 20000));
  // The reel didn't name the place (e.g. "a hidden café in Shibuya with tiramisu"): let Claude search the web
  // with the caption's clues, like a person would. Skipped if it already knows, or if there's nothing to search with.
  if (allLow(r) && ((reel && reel.caption) || cap)) {
    const more = [...content.slice(0, -1), { type: 'text', text: content[content.length - 1].text + SEARCH_NOTE }];
    try { const r2 = norm(await ask(KEY, more, true, 28000)); if (r2.found && (!r.found || !allLow(r2))) r = { ...r2, searched: true }; } catch {}
  }
  if (r.found) { const places = await Promise.all(r.places.map(refine)); r = { ...places[0], found: true, places, searched: r.searched }; }
  const read = reel ? { site: reel.site, caption: !!reel.caption, locationTag: reel.locationTag || null, cover: !!cover } : null;
  // The cover goes back to the app (POST only) so the place card can show it as a postcard photo; the app shrinks it.
  const coverOut = cover && cover.data.length < 2.5e6 ? `data:${cover.media_type};base64,${cover.data}` : null;
  return { result: r, read, coverOut };
}

// GET: tells the app whether the place finder is switched on.
// On preview links only (never the live site), ?url=… runs a full lookup so links can be tested in a browser.
export async function GET(request) {
  const ready = !!process.env.ANTHROPIC_API_KEY;
  const q = new URL(request.url).searchParams;
  if (!q.get('url') || process.env.VERCEL_ENV === 'production') return json({ ready });
  if (!ready) return json({ ready });
  if (!allowed((request.headers.get('x-forwarded-for') || '').split(',')[0].trim() || 'unknown')) return json({ error: 'rate_limited' }, 429);
  try {
    if (q.get('read') === '1') return json({ reel: await readReel(s(q.get('url'), 400)) });
    return json(await find({ link: s(q.get('url'), 400), cap: s(q.get('caption'), 800), city: s(q.get('city') || 'Tokyo', 60), country: s(q.get('country') || 'Japan', 60) }).then(({ coverOut, ...x }) => x));
  } catch (e) { return json({ error: e && e.code || 'error' }, 502); }
}

export async function POST(request) {
  if (!process.env.ANTHROPIC_API_KEY) return json({ error: 'The place finder isn’t set up yet', code: 'unavailable' }, 503);
  let b;
  try { b = await request.json(); } catch { return json({ error: 'Bad JSON' }, 400); }
  const link = s(b.link, 400), cap = s(b.caption, 800), city = s(b.city, 60), country = s(b.country, 60);
  const img = b.image && /^image\/(jpeg|png|webp|gif)$/.test(b.image.media_type) && typeof b.image.data === 'string' && b.image.data.length < 4e6 ? b.image : null;
  if (!link && !cap && !img) return json({ error: 'Nothing to look up' }, 400);
  const ip = (request.headers.get('x-forwarded-for') || '').split(',')[0].trim() || 'unknown';
  if (!allowed(ip)) return json({ error: 'Too many lookups, try again later', code: 'rate_limited' }, 429);
  try {
    const { coverOut, ...rest } = await find({ link, cap, city, country, img });
    return json({ ...rest, cover: coverOut || null });
  } catch (e) {
    if (e && e.code === 'rate_limited') return json({ error: 'The AI is busy', code: 'rate_limited' }, 429);
    if (e && (e.name === 'TimeoutError' || e.name === 'AbortError')) return json({ error: 'Took too long', code: 'timeout' }, 504);
    console.error('find failed', e && (e.message || e.code));
    return json({ error: 'AI error', code: 'upstream' }, 502);
  }
}
