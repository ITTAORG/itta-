// Directions for the Vercel site: the real path, distance and travel time between saved places.
// Uses Geoapify Routing with GEOAPIFY_API_KEY (Vercel › Settings › Environment Variables), so the key stays on the server.
// GET /api/route?points=lat,lng|lat,lng[|…]&mode=walk|transit|drive
//   points: where you are first, then each stop in order (2 to 10 points).
// Returns { mode, distance (m), time (s), legs:[{distance,time}], path:[[lat,lng],…] }.
// Train and bus times are rough (Geoapify's transit data); the app sends people to Google or Apple Maps for real timetables.

const LIMIT = Number(process.env.ROUTE_LIMIT_PER_HOUR || 120); // route lookups per hour per visitor
const hits = new Map();
const MODES = { walk: ['walk'], drive: ['drive'], transit: ['transit', 'approximated_transit'] };

const json = (body, status = 200, cache = 'no-store') =>
  new Response(JSON.stringify(body), { status, headers: { 'content-type': 'application/json', 'cache-control': cache } });

function allowed(ip) {
  const now = Date.now(), hour = 3600e3;
  const list = (hits.get(ip) || []).filter(t => now - t < hour);
  if (list.length >= LIMIT) { hits.set(ip, list); return false; }
  list.push(now); hits.set(ip, list);
  if (hits.size > 5000) for (const [k, v] of hits) if (!v.length || now - v[v.length - 1] > hour) hits.delete(k);
  return true;
}

// Keep the line light: drop points closer than ~4 m and cap the total.
function thin(coords, max = 600) {
  const out = [];
  let last = null;
  for (const [lon, lat] of coords) {
    if (!isFinite(lat) || !isFinite(lon)) continue;
    if (last && Math.abs(lat - last[0]) < 4e-5 && Math.abs(lon - last[1]) < 4e-5) continue;
    last = [Math.round(lat * 1e5) / 1e5, Math.round(lon * 1e5) / 1e5];
    out.push(last);
  }
  if (out.length <= max) return out;
  const step = out.length / max, res = [];
  for (let i = 0; i < max; i++) res.push(out[Math.floor(i * step)]);
  res.push(out[out.length - 1]);
  return res;
}

export async function GET(request) {
  const K = process.env.GEOAPIFY_API_KEY;
  if (!K) return json({ error: 'Directions are not set up' }, 503);
  const ip = (request.headers.get('x-forwarded-for') || '').split(',')[0].trim() || 'anon';
  if (!allowed(ip)) return json({ error: 'Too many directions for now. Try again in a bit.' }, 429);

  const q = new URL(request.url).searchParams;
  const mode = MODES[q.get('mode')] ? q.get('mode') : 'walk';
  const pts = String(q.get('points') || '').split('|').map(p => p.split(',').map(Number));
  if (pts.length < 2 || pts.length > 10 || !pts.every(p => p.length === 2 && Math.abs(p[0]) <= 90 && Math.abs(p[1]) <= 180 && p.every(isFinite)))
    return json({ error: 'Bad points' }, 400);
  const waypoints = pts.map(p => `${p[0].toFixed(6)},${p[1].toFixed(6)}`).join('|');

  for (const gm of MODES[mode]) {
    try {
      const res = await fetch(`https://api.geoapify.com/v1/routing?waypoints=${encodeURIComponent(waypoints)}&mode=${gm}&apiKey=${encodeURIComponent(K)}`,
        { signal: AbortSignal.timeout(10000) });
      if (!res.ok) continue;
      const data = await res.json();
      const f = data?.features?.[0];
      if (!f?.properties) continue;
      const g = f.geometry || {};
      const lines = g.type === 'LineString' ? [g.coordinates] : (g.coordinates || []);
      const path = thin(lines.flat());
      if (path.length < 2) continue;
      return json({
        mode, rough: gm === 'approximated_transit',
        distance: Math.round(f.properties.distance || 0),
        time: Math.round(f.properties.time || 0),
        legs: (f.properties.legs || []).map(l => ({ distance: Math.round(l.distance || 0), time: Math.round(l.time || 0) })),
        path,
      }, 200, 'public, max-age=300');
    } catch { /* try the next mode, then give up */ }
  }
  return json({ error: 'No route found' }, 404);
}
