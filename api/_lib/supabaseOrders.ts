// Supabase Direct Order Integration for RTOM Brand
// Syncs customer orders directly into the shared Delivery Guru / RTOM backend
// (https://wiszrmkaddpvxghizymi.supabase.co) under brand: 'rtom'.
// Automatically feeds into:
// 1. Operations & Admin Orders Board for the selected delivery date
// 2. Kitchen Prep Sheets for Chef Sam
// 3. Delivery Routes & Stops for Rider Dispatch

// Server-only. The service-role key comes from Vercel env vars and is never sent to the browser.
import { SUPABASE_DISH_MAP } from '../../src/lib/dishMap.js';
import { DISHES as FALLBACK_DISHES } from '../../src/data/dishes.js';
import { supabaseHeaders } from './http.js';

const SUPABASE_URL = String(process.env.SUPABASE_URL || 'https://wiszrmkaddpvxghizymi.supabase.co').trim();
const SUPABASE_KEY = String(process.env.SUPABASE_SERVICE_ROLE_KEY || '').trim();

// Delivery slots in Supabase
export const DINNER_SLOT_ID = '47d72ca1-1a6a-42f9-8985-fda83a2f61b8';
export const LUNCH_SLOT_ID = '5cf343f0-7d9a-4d55-8419-b1d73d756473';

export type OrderItemPayload = {
  dishId: string;
  name: string;
  quantity: number;
  unitPrice: number;
  selectedOptions?: { optionName: string }[];
};

export type SupabaseOrderPayload = {
  customerName: string;
  customerPhone: string;
  customerAddress: string;
  deliveryDate: string; // YYYY-MM-DD or readable string
  timeSlot: string;
  items: OrderItemPayload[];
  subtotal: number;
  deliveryFee: number;
  grandTotal: number;
  notes?: string;
};

function normalizeDigits(raw: string): string {
  return String(raw || '').replace(/\D/g, '');
}

function parseDeliveryDateISO(dateStr: string): string {
  if (!dateStr || dateStr.toLowerCase().includes('today')) {
    return new Date().toISOString().slice(0, 10);
  }
  // If already YYYY-MM-DD
  if (/^\d{4}-\d{2}-\d{2}$/.test(dateStr)) {
    return dateStr;
  }
  // Try parsing date string like "Friday, Sep 18"
  try {
    const parsed = new Date(dateStr);
    if (!isNaN(parsed.getTime())) {
      return parsed.toISOString().slice(0, 10);
    }
  } catch {
    // fallback to today
  }
  return new Date().toISOString().slice(0, 10);
}

const isUuid = (id: string) => /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(id);

/** Today's date in Edmonton as YYYY-MM-DD. */
export function edmontonTodayISO(): string {
  return new Intl.DateTimeFormat('en-CA', { timeZone: 'America/Edmonton', year: 'numeric', month: '2-digit', day: '2-digit' }).format(new Date());
}

/**
 * Returns the names of dishes in the order that need at least one day's
 * notice (lead_time_days > 0), so a same-day request can be refused.
 * Reads live dish settings; if that isn't possible it falls back to the
 * site's built-in menu data, matched by name, rather than letting it through.
 */
export async function dishesNeedingNotice(items: Array<{ dishId: string; name: string }>): Promise<string[]> {
  const fallback = () => items
    .filter((it) => {
      const local = FALLBACK_DISHES.find((d) => d.id === it.dishId || d.name.toLowerCase() === String(it.name || '').toLowerCase());
      return (local?.leadTimeDays ?? 0) > 0;
    })
    .map((it) => it.name);
  const uuids = Array.from(new Set(items
    .map((it) => (isUuid(it.dishId) ? it.dishId : (SUPABASE_DISH_MAP[it.dishId] || '')))
    .filter(Boolean)));
  if (uuids.length === 0 || !SUPABASE_KEY) return fallback();
  try {
    const res = await fetch(
      `${SUPABASE_URL}/rest/v1/dishes?id=in.(${uuids.join(',')})&select=name,lead_time_days`,
      { headers: supabaseHeaders(SUPABASE_KEY) },
    );
    if (!res.ok) return fallback();
    const rows = await res.json() as Array<{ name: string; lead_time_days: number | null }>;
    return rows.filter((r) => Number(r.lead_time_days || 0) > 0).map((r) => r.name);
  } catch {
    return fallback();
  }
}

/**
 * Inserts order directly into Supabase (profiles, addresses, orders, order_items)
 * Fire-and-forget safe: will never throw unhandled errors.
 */
export async function pushOrderToSupabase(
  payload: SupabaseOrderPayload
): Promise<{ orderId?: string; error?: string }> {
  if (!SUPABASE_KEY) {
    console.error('[Supabase Order] SUPABASE_SERVICE_ROLE_KEY is not set');
    return { error: 'Server not configured' };
  }
  try {
    const digits = normalizeDigits(payload.customerPhone);
    const last10 = digits.length >= 10 ? digits.slice(-10) : digits;
    const cleanPhone = digits.length > 0 ? digits : '0000000000';
    const deliveryDateISO = parseDeliveryDateISO(payload.deliveryDate);

    // 1. Find or create Customer Profile
    let userId: string | null = null;
    if (last10.length >= 7) {
      const checkRes = await fetch(
        `${SUPABASE_URL}/rest/v1/profiles?brand=eq.rtom&phone=ilike.*${last10}*&select=id`,
        {
          headers: {
            ...supabaseHeaders(SUPABASE_KEY),
          },
        }
      );
      if (checkRes.ok) {
        const found = await checkRes.json();
        if (Array.isArray(found) && found.length > 0) {
          userId = found[0].id;
        }
      }
    }

    if (!userId) {
      // Create auth user + profile
      const pseudoEmail = `phone${cleanPhone}@rtom.deliveryguru.local`;
      const createAuthRes = await fetch(`${SUPABASE_URL}/auth/v1/admin/users`, {
        method: 'POST',
        headers: {
          ...supabaseHeaders(SUPABASE_KEY),
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          email: pseudoEmail,
          password: `RtomGuest!${Math.random().toString(36).slice(-8)}`,
          email_confirm: true,
          user_metadata: { full_name: payload.customerName || 'RTOM Guest' },
        }),
      });

      if (createAuthRes.ok) {
        const authData = await createAuthRes.json();
        userId = authData?.id || authData?.user?.id;
      } else {
        console.error('[Supabase Order] Auth user create failed:', createAuthRes.status, await createAuthRes.text());
      }

      if (userId) {
        const profileRes = await fetch(`${SUPABASE_URL}/rest/v1/profiles`, {
          method: 'POST',
          headers: {
            ...supabaseHeaders(SUPABASE_KEY),
            'Content-Type': 'application/json',
            Prefer: 'resolution=merge-duplicates',
          },
          body: JSON.stringify({
            id: userId,
            full_name: payload.customerName || 'RTOM Guest',
            phone: cleanPhone,
            role: 'customer',
            brand: 'rtom',
            dietary_preference: 'non-veg',
            customer_status: 'active',
          }),
        });
        if (!profileRes.ok) {
          // Without a profile the address/order inserts fail on their foreign keys.
          console.error('[Supabase Order] Profile insert failed:', await profileRes.text());
          return { error: 'Customer profile insert failed' };
        }
      }
    }

    // Fallback user if auth creation fails
    if (!userId) {
      console.warn('[Supabase Order] Could not resolve customer profile ID');
      return { error: 'Customer profile setup skipped' };
    }

    // Extract Canadian postal code (e.g. T5J 0K1 or T5J0K1) or default to Edmonton central T5J 0K1
    const postalMatch = (payload.customerAddress || '').match(/[A-Za-z]\d[A-Za-z][ -]?\d[A-Za-z]\d/);
    const postalCode = postalMatch ? postalMatch[0].toUpperCase() : 'T5J 0K1';

    // 2. Create Address record
    const addrRes = await fetch(`${SUPABASE_URL}/rest/v1/addresses`, {
      method: 'POST',
      headers: {
        ...supabaseHeaders(SUPABASE_KEY),
        'Content-Type': 'application/json',
        Prefer: 'return=representation',
      },
      body: JSON.stringify({
        user_id: userId,
        label: 'Delivery Address',
        line1: payload.customerAddress || 'Edmonton, AB',
        city: 'Edmonton',
        state: 'AB',
        postal_code: postalCode,
        is_default: true,
      }),
    });

    let addressId: string | null = null;
    if (addrRes.ok) {
      const addrs = await addrRes.json();
      addressId = addrs[0]?.id;
    }

    if (!addressId) {
      console.error('[Supabase Order] Address creation failed:', addrRes.ok ? 'no id returned' : await addrRes.text());
      return { error: 'Address creation failed' };
    }

    // 3. Create Order in 'draft' status awaiting admin approval
    const notesSummary = [
      '[whatsapp-order]',
      '[pending-approval]',
      'Website WhatsApp Order (Pending Admin Approval)',
      payload.notes || '',
      `Phone: ${payload.customerPhone}`,
      `Time Window: ${payload.timeSlot}`,
    ]
      .filter(Boolean)
      .join('\n');

    const orderRes = await fetch(`${SUPABASE_URL}/rest/v1/orders`, {
      method: 'POST',
      headers: {
        ...supabaseHeaders(SUPABASE_KEY),
        'Content-Type': 'application/json',
        Prefer: 'return=representation',
      },
      body: JSON.stringify({
        user_id: userId,
        brand: 'rtom',
        delivery_date: deliveryDateISO,
        slot_id: (payload.timeSlot || '').toLowerCase().includes('lunch')
          ? LUNCH_SLOT_ID
          : DINNER_SLOT_ID,
        address_id: addressId,
        status: 'draft',
        payment_status: 'unpaid',
        notes: notesSummary,
        total_amount: payload.grandTotal,
      }),
    });

    if (!orderRes.ok) {
      const errText = await orderRes.text();
      console.warn('[Supabase Order] Failed to insert order:', errText);
      return { error: errText };
    }

    const createdOrders = await orderRes.json();
    const orderId = createdOrders[0]?.id;

    if (!orderId) {
      return { error: 'No order ID returned' };
    }

    // 4. Create Order Items
    const itemsToInsert = payload.items.map((item) => {
      const dishUuid = isUuid(item.dishId) ? item.dishId : (SUPABASE_DISH_MAP[item.dishId] || null);
      const variationLabel = item.selectedOptions
        ?.map((opt) => opt.optionName)
        .join(', ');

      return {
        order_id: orderId,
        dish_id: dishUuid,
        dish_name: item.name,
        quantity: item.quantity,
        unit_price: item.unitPrice,
        variation_label: variationLabel || null,
      };
    });

    if (itemsToInsert.length > 0) {
      await fetch(`${SUPABASE_URL}/rest/v1/order_items`, {
        method: 'POST',
        headers: {
          ...supabaseHeaders(SUPABASE_KEY),
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(itemsToInsert),
      });
    }

    console.log(`[Supabase Order] Successfully synced order #${orderId.slice(0, 8)} for ${deliveryDateISO}`);
    return { orderId };
  } catch (err: any) {
    console.warn('[Supabase Order] Non-blocking push error:', err);
    return { error: err?.message || 'Unknown error' };
  }
}
