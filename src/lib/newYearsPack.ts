// The $125 4-shank pack launched as a New Year's Eve item. Orders for that
// delivery close at the end of Dec 30 2026 (Edmonton); from Dec 31 it stays on
// the menu as the everyday family and office pack (Samar, Dec 24 2026). Once
// the dish itself is renamed in the database this does nothing.
// Mirror of api/_lib/new-years-pack.ts in the delivery-guru repo.
const NEW_YEARS_PACK_ID = '7d0c5b1e-4a52-4f0e-9c31-20261231f004';
const EVERYDAY_PACK_FROM = '2026-12-31';

export function withEverydayPack<T extends { id?: unknown; name?: unknown }>(row: T, now: Date = new Date()): T {
  if (String(row.id) !== NEW_YEARS_PACK_ID || !/new year/i.test(String(row.name || ''))) return row;
  const today = new Intl.DateTimeFormat('en-CA', {
    timeZone: 'America/Edmonton', year: 'numeric', month: '2-digit', day: '2-digit',
  }).format(now);
  if (today < EVERYDAY_PACK_FROM) return row;
  return {
    ...row,
    name: '4-Shank Family & Office Pack',
    description:
      '4 braised lamb shanks over biryani rice, fall-off-the-bone tender and 100% halal. Comes with sauce and salad. For a family dinner or the office. Order a day ahead.',
  };
}
