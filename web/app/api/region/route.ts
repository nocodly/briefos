import { PRICES } from '@/lib/prices'

// GET /api/region → { country, tier, prices } for the visitor (Cloudflare's
// CF-IPCountry header). The app uses the country for its anonymous stats. The
// prices are the same everywhere; they stay here for app versions up to
// 27.6.31, which read { pro, max, topup (10 hours) } from this endpoint.

const CORS = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Methods': 'GET, OPTIONS',
  'Cache-Control': 'private, no-store'
}

export async function GET(request: Request) {
  const raw = request.headers.get('cf-ipcountry')
  const country = raw && raw !== 'XX' && raw !== 'T1' ? raw.toUpperCase() : null
  return Response.json(
    { country, tier: 1, prices: { pro: PRICES.pro.month, max: PRICES.max.month, topup: 700 } },
    { headers: CORS }
  )
}

export async function OPTIONS() {
  return new Response(null, { status: 204, headers: CORS })
}
