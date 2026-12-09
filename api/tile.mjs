// Street map tiles from Geoapify, served from our own site so the key stays secret.
// The key is GEOAPIFY_API_KEY in Vercel › Settings › Environment Variables.
// Vercel's CDN keeps each tile for 30 days, so repeat views don't use Geoapify credits.
// /api/tile/:z/:x/:y is rewritten to /api/tile?z=&x=&y= in vercel.json.

const bad = (status, msg) => new Response(msg, { status, headers: { 'cache-control': 'no-store' } });

export async function GET(request) {
  const K = process.env.GEOAPIFY_API_KEY;
  if (!K) return bad(503, 'Map tiles are not set up');
  const q = new URL(request.url).searchParams;
  const Z = Number(q.get('z')), X = Number(q.get('x')), Y = Number(q.get('y')), n = 2 ** Z;
  if (![Z, X, Y].every(Number.isInteger) || Z < 2 || Z > 19 || X < 0 || Y < 0 || X >= n || Y >= n) return bad(400, 'Bad tile');
  const style = (process.env.GEOAPIFY_MAP_STYLE || 'positron').replace(/[^a-z0-9-]/g, '');
  try {
    const res = await fetch(`https://maps.geoapify.com/v1/tile/${style}/${Z}/${X}/${Y}@2x.png?apiKey=${encodeURIComponent(K)}`,
      { signal: AbortSignal.timeout(8000) });
    if (!res.ok) return bad(502, 'Tile error ' + res.status);
    return new Response(await res.arrayBuffer(), {
      headers: {
        'content-type': res.headers.get('content-type') || 'image/png',
        'cache-control': 'public, max-age=604800',
        'cdn-cache-control': 'public, max-age=2592000',
      },
    });
  } catch {
    return bad(504, 'Tile timeout');
  }
}
