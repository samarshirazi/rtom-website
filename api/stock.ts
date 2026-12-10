// GET /api/stock?date=YYYY-MM-DD — today's same-day stock, read server-side
// so the browser never needs a privileged Supabase key.
import { json } from './_lib/http.js';

const SUPABASE_URL = String(process.env.SUPABASE_URL || 'https://wiszrmkaddpvxghizymi.supabase.co').trim();
const SUPABASE_KEY = String(process.env.SUPABASE_SERVICE_ROLE_KEY || '').trim();

export async function GET(request: Request): Promise<Response> {
  if (!SUPABASE_KEY) return json({ error: 'Server not configured' }, 500);

  const date = new URL(request.url).searchParams.get('date') || '';
  if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) return json({ error: 'Invalid date' }, 400);

  const res = await fetch(
    `${SUPABASE_URL}/rest/v1/same_day_dish_stock?delivery_date=eq.${date}&select=dish_id,units_remaining`,
    { headers: { apikey: SUPABASE_KEY, Authorization: `Bearer ${SUPABASE_KEY}` } }
  ).catch(() => null);
  if (!res || !res.ok) return json({ error: 'Stock unavailable' }, 502);

  const rows = await res.json().catch(() => []);
  return json(Array.isArray(rows) ? rows : [], 200, { 'Cache-Control': 's-maxage=30, stale-while-revalidate=60' });
}
