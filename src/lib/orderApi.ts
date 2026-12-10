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

/** Saves the order to Supabase and the GHL pipeline (fire-and-forget). */
export function submitWebsiteOrder(payload: WebsiteOrderPayload): void {
  postJson('/api/order', payload);
}

/** Saves a catering inquiry to GHL (fire-and-forget). */
export function submitCateringInquiry(payload: CateringInquiryPayload): void {
  postJson('/api/catering', payload);
}
