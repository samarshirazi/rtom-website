// Opening hours and the first-order offer, shown in the hero and the footer.
//
// PREVIEW ONLY: Samar hasn't picked the hours yet, so `?hours=b` on the
// preview shows the second option. Once he picks, keep one and drop the switch.
const HOURS_OPTIONS = {
  a: ['Monday – Sunday: 11:00 AM until sold out'],
  b: ['Monday – Sunday: 10:00 AM – 2:00 PM', 'and 5:00 PM – 8:50 PM'],
} as const;

function pickHours(): readonly string[] {
  if (typeof window !== 'undefined') {
    const choice = new URLSearchParams(window.location.search).get('hours');
    if (choice === 'b') return HOURS_OPTIONS.b;
  }
  return HOURS_OPTIONS.a;
}

export const OPENING_HOURS: readonly string[] = pickHours();

export const FIRST_ORDER_OFFER = {
  headline: 'First order? Get a whole chicken leg FREE',
  detail: 'Added to your first order in the RTOM app, on any dish. One per customer.',
};
