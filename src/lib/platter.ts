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
  /** How many the full set holds. */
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

/** The full set priced item by item. */
export const FULL_SET_ITEM_TOTAL = ITEMS.reduce((sum, item) => sum + item.inBox * item.price, 0);

export const PLATTER_MAX_QTY = 20;

/** A platter needs this many different meats, so it can't stand in for a cheaper single dish (Samar, Dec 25 2026). */
export const PLATTER_MIN_MEATS = 2;

export type PlatterChoice = Record<string, number>;

export const standardPlatter = (): PlatterChoice =>
  Object.fromEntries(ITEMS.map((item) => [item.id, item.inBox]));

export type PlatterPrice = {
  total: number;
  /** The same food priced item by item, before any full-set discount. */
  itemTotal: number;
  /** Everything in the full set is there, so its discount applies. */
  isFullSet: boolean;
  /** What the full set would cost with the same extras on top. */
  fullSetTotal: number;
  /** False until the platter has enough different meats to be ordered. */
  canOrder: boolean;
};

/**
 * The full set (one of every main meat, two shanks) costs `fullSetPrice`, which
 * is its discount, and anything on top adds its item price. Any other mix costs
 * the sum of its items, with no discount (Samar, Dec 25 2026).
 */
export function platterPrice(choice: PlatterChoice, fullSetPrice: number): PlatterPrice {
  const qty = (item: PlatterItem) => Math.max(0, choice[item.id] || 0);
  const itemTotal = ITEMS.reduce((sum, item) => sum + qty(item) * item.price, 0);
  const fullSetTotal = ITEMS.reduce((sum, item) => sum + Math.max(0, qty(item) - item.inBox) * item.price, fullSetPrice);
  const isFullSet = ITEMS.every((item) => qty(item) >= item.inBox);
  return {
    total: isFullSet ? fullSetTotal : itemTotal,
    itemTotal,
    isFullSet,
    fullSetTotal,
    canOrder: PLATTER_MEATS.filter((item) => qty(item) > 0).length >= PLATTER_MIN_MEATS,
  };
}

/** The line that explains a changed platter's price, or null for the full set. */
export function platterNote(price: PlatterPrice, fullSetPrice: number): string | null {
  if (!price.canOrder) return `Pick at least ${PLATTER_MIN_MEATS} different meats for your platter.`;
  if (price.isFullSet) return null;
  if (price.itemTotal >= price.fullSetTotal) {
    return `The full set is a better deal: more food for $${price.fullSetTotal}, plus free drumsticks and potatoes.`;
  }
  return `Priced per item. The full set is $${fullSetPrice}, saves $${FULL_SET_ITEM_TOTAL - fullSetPrice}, and comes with free drumsticks and potatoes.`;
}
