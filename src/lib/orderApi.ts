// Browser side of order capture. Holds no secrets: it posts to our own
// Vercel functions (api/order.ts, api/catering.ts), which talk to Supabase
// and GoHighLevel with server-only keys.

export type OrderItemPayload = {
  dishId: string;
  name: string;
  quantity: number;
  unitPrice: number;
  selectedOptions?: { optionName: string }[];
};

export type WebsiteOrderPayload = {
  customerName: string;
  customerPhone: string;
  customerAddress: string;
  deliveryDate: string;
  timeSlot: string;
  items: OrderItemPayload[];
  itemsSummary: string;
  subtotal: number;
  deliveryFee: number;
  grandTotal: number;
  notes?: string;
  deliveryType?: 'same-day' | 'pre-order';
};

export type CateringInquiryPayload = {
  guestCount?: number;
  selectedMeats?: string[];
  selectedSides?: string[];
  serviceStyle?: string;
  totalPrice?: number;
  perPersonPrice?: number;
  customerName?: string;
  customerPhone?: string;
  notes?: string;
};

// keepalive lets the request finish even though WhatsApp opens right after.
function postJson(path: string, body: unknown): void {
  fetch(path, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
    keepalive: true,
  }).catch((err) => console.warn(`[${path}] Non-blocking push skipped:`, err));
}

/**
 * Saves the order to Supabase (orders board). Resolves true only when the server
 * confirms the order was stored, so the UI never claims a save that failed.
 */
export async function submitWebsiteOrder(payload: WebsiteOrderPayload): Promise<boolean> {
  try {
    const res = await fetch('/api/order', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
      keepalive: true,
    });
    if (!res.ok) {
      console.warn('[/api/order] Order not saved:', res.status);
      return false;
    }
    const data = await res.json().catch(() => null);
    return Boolean(data?.ok && data?.orderId);
  } catch (err) {
    console.warn('[/api/order] Order not saved:', err);
    return false;
  }
}

/** Saves a catering inquiry to GHL (fire-and-forget). */
export function submitCateringInquiry(payload: CateringInquiryPayload): void {
  postJson('/api/catering', payload);
}
