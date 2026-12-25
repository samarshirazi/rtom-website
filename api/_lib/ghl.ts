// GoHighLevel (GHL) Lead & Order Capture Service
// Runs inside Vercel serverless functions (api/order.ts, api/catering.ts) only.

const GHL_API_BASE = 'https://services.leadconnectorhq.com';
const GHL_API_VERSION = '2021-07-28';

// Server-only. Secrets come from Vercel env vars and are never sent to the browser.
const env = (name: string): string => String(process.env[name] || '').trim();
// Default is the RTOM BBQ sub-account. The old default was NanoDado's.
const LOCATION_ID = env('GHL_LOCATION_ID') || 'QjAubGRyxacRPdmXyTNn';
const API_TOKEN = env('GHL_API_TOKEN');
// No pipeline defaults: the old IDs belonged to another sub-account. Set both
// env vars to RTOM BBQ's pipeline to create opportunities.
const PIPELINE_ID = env('GHL_PIPELINE_ID');
const STAGE_NEW_LEAD = env('GHL_STAGE_NEW_LEAD');
const WEBHOOK_URL = env('GHL_WEBHOOK_URL');

function splitName(fullName: string): { firstName: string; lastName: string } {
  const clean = (fullName || '').trim();
  if (!clean) return { firstName: 'BBQ Guest', lastName: '' };
  const parts = clean.split(/\s+/);
  if (parts.length === 1) return { firstName: parts[0], lastName: '' };
  return { firstName: parts[0], lastName: parts.slice(1).join(' ') };
}

export type GhlOrderPayload = {
  customerName: string;
  customerPhone: string;
  customerAddress: string;
  deliveryDate: string;
  timeSlot: string;
  itemsSummary: string;
  subtotal: number;
  deliveryFee: number;
  grandTotal: number;
  deliveryType?: 'same-day' | 'pre-order';
};

export type GhlCateringPayload = {
  customerName: string;
  customerPhone: string;
  notes?: string;
};

/**
 * Capture BBQ Cart Order in GoHighLevel (Contacts & Opportunities)
 */
export async function pushOrderToGhl(payload: GhlOrderPayload): Promise<void> {
  const { firstName, lastName } = splitName(payload.customerName);

  const tags = [
    'rtom-order',
    'rtom-whatsapp-order',
    'waiting-admin-approval',
    'status:pending-approval',
    'source:website-whatsapp',
    'edmonton',
    payload.deliveryType === 'same-day' ? 'delivery:same-day' : 'delivery:pre-order',
  ];

  const contactBody = {
    locationId: LOCATION_ID,
    firstName,
    lastName,
    phone: payload.customerPhone,
    address1: payload.customerAddress,
    city: 'Edmonton',
    state: 'AB',
    country: 'CA',
    tags,
  };

  // 1. Optional Inbound Webhook (GHL Automation Workflow trigger for instant SMS/alert)
  if (WEBHOOK_URL) {
    await fetch(WEBHOOK_URL, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        event: 'whatsapp_order_pending_approval',
        needs_admin_approval: true,
        ...payload,
        tags,
      }),
    }).catch((err) => console.warn('[GHL Webhook] Error:', err));
  }

  // 2. Direct GHL REST API Upsert (Fire-and-forget)
  if (LOCATION_ID && API_TOKEN) {
    try {
      const res = await fetch(`${GHL_API_BASE}/contacts/upsert`, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${API_TOKEN}`,
          'Version': GHL_API_VERSION,
          'Content-Type': 'application/json',
          'Accept': 'application/json',
        },
        body: JSON.stringify(contactBody),
      });

      if (res.ok) {
        const json = await res.json().catch(() => ({}));
        const contactId = json?.contact?.id || json?.id;

        // If pipeline configured, create an Opportunity marked PENDING APPROVAL
        if (contactId && PIPELINE_ID && STAGE_NEW_LEAD) {
          await fetch(`${GHL_API_BASE}/opportunities`, {
            method: 'POST',
            headers: {
              'Authorization': `Bearer ${API_TOKEN}`,
              'Version': GHL_API_VERSION,
              'Content-Type': 'application/json',
            },
            body: JSON.stringify({
              pipelineId: PIPELINE_ID,
              pipelineStageId: STAGE_NEW_LEAD,
              locationId: LOCATION_ID,
              contactId,
              name: `🔥 PENDING APPROVAL (WhatsApp): ${payload.customerName} ($${payload.grandTotal.toFixed(2)})`,
              status: 'open',
              monetaryValue: payload.grandTotal,
            }),
          }).catch((err) => console.warn('[GHL Opportunity] Error:', err));
        }
      } else {
        const text = await res.text().catch(() => '');
        console.warn(`[GHL] Upsert notice (${res.status}): ${text.slice(0, 150)}`);
      }
    } catch (err) {
      console.warn('[GHL] Non-blocking push skipped:', err);
    }
  }
}

/**
 * Capture Catering Inquiry in GoHighLevel
 */
export async function pushCateringToGhl(payload: GhlCateringPayload): Promise<boolean> {
  const { firstName, lastName } = splitName(payload.customerName || 'Catering Guest');
  const tags = ['rtom-catering-lead', 'source:website-estimator', 'edmonton'];

  if (WEBHOOK_URL) {
    await fetch(WEBHOOK_URL, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ event: 'catering_inquiry', ...payload, tags }),
    }).catch(() => {});
  }

  if (!LOCATION_ID || !API_TOKEN) {
    console.warn('[GHL Catering] GHL_API_TOKEN is not set, inquiry not saved');
    return false;
  }

  const post = (path: string, body: unknown) =>
    fetch(`${GHL_API_BASE}${path}`, {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${API_TOKEN}`,
        'Version': GHL_API_VERSION,
        'Content-Type': 'application/json',
        'Accept': 'application/json',
      },
      body: JSON.stringify(body),
    });

  const res = await post('/contacts/upsert', {
    locationId: LOCATION_ID,
    firstName,
    lastName,
    phone: payload.customerPhone,
    source: 'Website catering estimator',
  });
  const contactId = res.ok ? (await res.json().catch(() => null))?.contact?.id : undefined;
  if (!contactId) {
    console.warn(`[GHL Catering] contact not saved (${res.status})`);
    return false;
  }

  // Tags are added on their own: sending them with the upsert would replace a returning customer's tags.
  const extras = await Promise.all([
    post(`/contacts/${contactId}/tags`, { tags }),
    post(`/contacts/${contactId}/notes`, { body: payload.notes || 'Catering inquiry from the website estimator' }),
  ]);
  extras.forEach((r, n) => {
    if (!r.ok) console.warn(`[GHL Catering] ${n === 0 ? 'tags' : 'note'} not saved (${r.status})`);
  });
  // The note holds what the customer asked for, so without it the inquiry is not really saved.
  return extras[1].ok;
}
