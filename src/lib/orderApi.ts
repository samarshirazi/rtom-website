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
  customerName: string;
  /** +1 followed by 10 digits. */
  customerPhone: string;
  notes: string;
};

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

/** Saves a catering inquiry to GHL. Resolves true only when the server confirms it was stored. */
export async function submitCateringInquiry(payload: CateringInquiryPayload): Promise<boolean> {
  try {
    const res = await fetch('/api/catering', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
      // Lets the request finish even though WhatsApp opens at the same time.
      keepalive: true,
    });
    return res.ok;
  } catch (err) {
    console.warn('[/api/catering] Inquiry not saved:', err);
    return false;
  }
}
