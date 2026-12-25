// POST /api/catering — catering inquiry -> RTOM app -> GHL contact with a note.
// The app holds the GHL key, so this site does not need one.
import { json, readJson, str } from './_lib/http.js';

const APP_CATERING_URL = 'https://app.rtombbq.ca/api/rtom/catering';

export async function POST(request: Request): Promise<Response> {
  const body = await readJson(request);
  if (!body) return json({ error: 'Invalid request' }, 400);

  const customerName = str(body.customerName, 120).trim();
  const customerPhone = str(body.customerPhone, 20).trim();
  if (!customerName || !/^\+1\d{10}$/.test(customerPhone)) {
    return json({ error: 'Name and phone number are required' }, 400);
  }

  const saved = await fetch(APP_CATERING_URL, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ customerName, customerPhone, notes: str(body.notes, 2000) }),
    signal: AbortSignal.timeout(9000),
  })
    .then((res) => {
      if (!res.ok) console.warn(`[Catering] app answered ${res.status}, inquiry not saved`);
      return res.ok;
    })
    .catch((err) => {
      console.warn('[Catering] could not reach the app:', err);
      return false;
    });

  return json({ ok: saved }, saved ? 200 : 502);
}
