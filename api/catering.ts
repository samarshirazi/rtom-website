// POST /api/catering — catering inquiry -> GHL contact with a note. Uses GHL_API_TOKEN from Vercel env vars.
import { pushCateringToGhl } from './_lib/ghl.js';
import { json, readJson, str } from './_lib/http.js';

export async function POST(request: Request): Promise<Response> {
  const body = await readJson(request);
  if (!body) return json({ error: 'Invalid request' }, 400);

  const customerName = str(body.customerName, 120).trim();
  const customerPhone = str(body.customerPhone, 20).trim();
  if (!customerName || !/^\+1\d{10}$/.test(customerPhone)) {
    return json({ error: 'Name and phone number are required' }, 400);
  }

  const saved = await pushCateringToGhl({
    customerName,
    customerPhone,
    notes: str(body.notes, 2000) || undefined,
  }).catch((err) => {
    console.warn('[GHL Catering] push failed:', err);
    return false;
  });

  return json({ ok: saved }, saved ? 200 : 502);
}
