/**
 * The BBQ Platter as something the customer builds: how many of each item, and
 * what that costs. Item prices are the catering prices plus a whole chicken at
 * $49 (Samar, Dec 25 2026).
 * The website and the app each hold a copy; keep the two in step:
 * rtom-website src/lib/platter.ts, delivery-guru web/src/utils/platter.ts.
 */
export const PLATTER_ID = '4e9a9f93-b065-4621-8378-059d39a4cb47';

export type PlatterItem = {
  id: string;
  name: string;
  price: number;
  /** How many the full set holds; the customer can't go below it. */
  inBox: number;
};

export const PLATTER_MEATS: PlatterItem[] = [
  { id: 'leg', name: 'Whole leg of lamb', price: 139, inBox: 1 },
  { id: 'shank', name: 'Lamb shank', price: 22, inBox: 2 },
  { id: 'chicken', name: 'Whole roasted chicken', price: 49, inBox: 1 },
  { id: 'ribs', name: 'Beef short ribs', price: 35, inBox: 1 },
  { id: 'chicken-leg', name: 'Whole chicken leg', price: 13, inBox: 0 },
];

/** Portions on top of the rice, salad and jus that come with every platter. */
export const PLATTER_SIDES: PlatterItem[] = [
  { id: 'rice', name: 'Extra rice', price: 3.5, inBox: 0 },
  { id: 'jus', name: 'Extra jus', price: 1.5, inBox: 0 },
  { id: 'onions', name: 'Pickled onions', price: 1.5, inBox: 0 },
];

const ITEMS = [...PLATTER_MEATS, ...PLATTER_SIDES];

export const PLATTER_MAX_QTY = 20;

export type PlatterChoice = Record<string, number>;

export const standardPlatter = (): PlatterChoice =>
  Object.fromEntries(ITEMS.map((item) => [item.id, item.inBox]));

export type PlatterPrice = {
  total: number;
  /** The same food priced item by item, without the full-set discount. */
  itemTotal: number;
};

/**
 * Every platter is at least the full set, which costs `fullSetPrice` (its
 * discount). Anything on top adds its item price (Samar, Dec 25 2026).
 */
export function platterPrice(choice: PlatterChoice, fullSetPrice: number): PlatterPrice {
  const qty = (item: PlatterItem) => Math.max(item.inBox, choice[item.id] || 0);
  return {
    total: ITEMS.reduce((sum, item) => sum + (qty(item) - item.inBox) * item.price, fullSetPrice),
    itemTotal: ITEMS.reduce((sum, item) => sum + qty(item) * item.price, 0),
  };
}
