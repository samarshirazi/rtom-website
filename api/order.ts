// POST /api/order — website WhatsApp order -> Supabase (orders board) + GHL pipeline.
// Keys live in Vercel env vars: SUPABASE_SERVICE_ROLE_KEY, GHL_API_TOKEN.
import { pushOrderToSupabase, dishesNeedingNotice, edmontonTodayISO } from './_lib/supabaseOrders.js';
import { pushOrderToGhl } from './_lib/ghl.js';
import { json, readJson, str, num } from './_lib/http.js';

export async function POST(request: Request): Promise<Response> {
  const body = await readJson(request);
  if (!body || !Array.isArray(body.items) || body.items.length === 0 || body.items.length > 40) {
    return json({ error: 'Invalid order' }, 400);
  }

  const customerName = str(body.customerName, 120);
  const customerPhone = str(body.customerPhone, 40);
  const customerAddress = str(body.customerAddress, 300);
  if (!customerName || !customerPhone || !customerAddress) {
    return json({ error: 'Name, phone and address are required' }, 400);
  }

  const items = body.items.map((i: any) => ({
    dishId: str(i?.dishId, 80),
    name: str(i?.name, 120),
    quantity: Math.max(1, Math.min(100, Math.round(num(i?.quantity)))),
    unitPrice: num(i?.unitPrice),
    selectedOptions: Array.isArray(i?.selectedOptions)
      ? i.selectedOptions.slice(0, 10).map((o: any) => ({ optionName: str(o?.optionName, 80) }))
      : undefined,
  }));

  // Lamb shank and sides can go out today; every other dish needs a day's notice.
  const requestedDate = str(body.deliveryDate, 60);
  if (!requestedDate || requestedDate <= edmontonTodayISO()) {
    const needNotice = await dishesNeedingNotice(items.map((i: any) => ({ dishId: i.dishId, name: i.name })));
    if (needNotice.length > 0) {
      return json({ error: `${needNotice.join(', ')} need${needNotice.length === 1 ? 's' : ''} to be ordered a day ahead. Please pick tomorrow or later.` }, 400);
    }
  }

  const common = {
    customerName,
    customerPhone,
    customerAddress,
    deliveryDate: str(body.deliveryDate, 60),
    timeSlot: str(body.timeSlot, 60),
    subtotal: num(body.subtotal),
    deliveryFee: num(body.deliveryFee),
    grandTotal: num(body.grandTotal),
  };

  const [supabase] = await Promise.all([
    pushOrderToSupabase({ ...common, items, notes: str(body.notes, 500) }),
    pushOrderToGhl({
      ...common,
      itemsSummary: str(body.itemsSummary, 2000),
      deliveryType: body.deliveryType === 'same-day' ? 'same-day' : 'pre-order',
    }).catch((err) => console.warn('[GHL] push failed:', err)),
  ]);

  return json({ ok: !supabase.error, orderId: supabase.orderId ?? null }, supabase.error ? 502 : 200);
}
