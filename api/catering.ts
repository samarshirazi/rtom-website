// POST /api/catering — catering inquiry -> GHL contact. Uses GHL_API_TOKEN from Vercel env vars.
import { pushCateringToGhl } from './_lib/ghl.js';
import { json, readJson, str, num } from './_lib/http.js';

export async function POST(request: Request): Promise<Response> {
  const body = await readJson(request);
  if (!body) return json({ error: 'Invalid request' }, 400);

  await pushCateringToGhl({
    customerName: str(body.customerName, 120) || undefined,
    customerPhone: str(body.customerPhone, 40) || undefined,
    guestCount: num(body.guestCount),
    serviceStyle: str(body.serviceStyle, 60) || undefined,
    totalPrice: num(body.totalPrice) || undefined,
    perPersonPrice: num(body.perPersonPrice) || undefined,
    selectedMeats: Array.isArray(body.selectedMeats) ? body.selectedMeats.slice(0, 20).map((m: unknown) => str(m, 80)) : undefined,
    selectedSides: Array.isArray(body.selectedSides) ? body.selectedSides.slice(0, 20).map((m: unknown) => str(m, 80)) : undefined,
    notes: str(body.notes, 2000) || undefined,
  }).catch((err) => console.warn('[GHL Catering] push failed:', err));

  return json({ ok: true });
}
