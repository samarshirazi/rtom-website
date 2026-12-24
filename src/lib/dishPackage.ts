/**
 * What each dish comes with: the short hook on the menu card, and the "What's
 * in the box" list on the dish page. Only promise what the kitchen includes
 * (it must match the dish descriptions in the database).
 * The website and the app each hold a copy; keep the two in step:
 * rtom-website src/lib/dishPackage.ts, delivery-guru web/src/utils/dish-package.ts.
 */
export type DishPackage = {
  hook: string;
  serves?: string;
  /** Everything in the box that has no price of its own (the priced food is in `parts`). */
  box: string[];
  /** How many of each free extra come with the dish. */
  free?: Partial<Record<keyof typeof FREE_EXTRAS, number>>;
  /** The paid food in the box, priced from the live menu, for the value breakdown. */
  parts?: Array<{ dishId: string; quantity: number; label: string }>;
};

/**
 * Free extras (Samar, Dec 24 2026): each lamb shank brings 2 drumsticks and 1
 * potato. `value` is the price of one as a side on the menu; keep them equal.
 */
const FREE_EXTRAS = {
  drumsticks: { icon: '🍗', one: 'baked drumstick', many: 'baked drumsticks', value: 3 },
  potatoes: { icon: '🥔', one: 'butter baked potato', many: 'butter baked potatoes', value: 2 },
};

const SHANK = '8626cb5f-58d5-4317-ab52-4b1726b10fd0';
const TWO_SHANKS = '2b59c7a4-6e13-4d8f-9a20-20261224f002';
const SHANK_PACK = '7d0c5b1e-4a52-4f0e-9c31-20261231f004';
const TWO_QUARTERS = '0c614cf5-5352-4dad-aa0d-a603c185e634';
const HALF_CHICKEN = 'a9b8cb72-574f-4855-9c65-85f12e1048d5';
const FULL_CHICKEN = '36441fdf-ff2a-44b3-81f9-c0dc15d0e6aa';
const SHORT_RIBS = '7b6b96b3-9b0a-4000-85b7-856a5b6198ff';
const LEG_OF_LAMB = '64726a02-6fbd-4096-957e-cc0a0282707d';
const PLATTER = '4e9a9f93-b065-4621-8378-059d39a4cb47';
const RICE = '5a112f1a-1c85-49be-b296-94c385f03cd8';
const MAC = '58b36edf-8cc6-46b4-bff9-566ea8da95dc';
const JUS = '16e71154-5834-4db4-9e41-93aebd888cfe';
const DRUMSTICK = '3f6a1c52-8d0e-4b7a-9c41-20261224d001';
const POTATO = '3f6a1c52-8d0e-4b7a-9c41-20261224b001';

const RICE_OR_MAC = 'Your choice of spiced basmati rice or mac & cheese';

const PACKAGES: Record<string, DishPackage> = {
  [SHANK]: {
    hook: 'A full plate: whole shank, rice, jus and salad',
    serves: '1',
    box: ['Spiced biryani rice', 'Jus', 'Salad'],
    free: { drumsticks: 2, potatoes: 1 },
    parts: [{ dishId: SHANK, quantity: 1, label: '1 whole bone-in lamb shank, slow-braised' }],
  },
  [TWO_SHANKS]: {
    hook: 'Two full plates with rice, jus and salad',
    serves: '2',
    box: [
      '2 portions of biryani rice',
      'Jus with each shank',
      'Salad with each shank',
    ],
    free: { drumsticks: 4, potatoes: 2 },
    parts: [{ dishId: SHANK, quantity: 2, label: '2 whole bone-in lamb shanks, slow-braised' }],
  },
  [SHANK_PACK]: {
    hook: 'Four shanks with rice, jus and salad',
    serves: '4',
    box: ['Biryani rice', 'Jus', 'Salad'],
    free: { drumsticks: 8, potatoes: 4 },
    parts: [{ dishId: SHANK, quantity: 4, label: '4 whole bone-in lamb shanks, slow-braised' }],
  },
  [TWO_QUARTERS]: {
    hook: 'Two leg-and-thigh quarters with a side',
    box: [
      RICE_OR_MAC,
      'Garlic sauce',
      'Salad',
    ],
    free: { potatoes: 1 },
    parts: [{ dishId: TWO_QUARTERS, quantity: 1, label: '2 roasted quarter chickens (leg and thigh), marinated 24 hours' }],
  },
  [HALF_CHICKEN]: {
    hook: 'Half a roasted chicken with a side',
    serves: '1 to 2',
    box: [RICE_OR_MAC, 'Garlic sauce', 'Salad'],
    free: { potatoes: 1 },
    parts: [{ dishId: HALF_CHICKEN, quantity: 1, label: 'Half a roasted chicken in our spice rub' }],
  },
  [FULL_CHICKEN]: {
    hook: 'A whole roasted chicken with a side',
    serves: '2 to 4',
    box: [RICE_OR_MAC, 'Garlic sauce', 'Family-size salad'],
    free: { potatoes: 2 },
    parts: [{ dishId: FULL_CHICKEN, quantity: 1, label: '1 whole roasted chicken' }],
  },
  [SHORT_RIBS]: {
    hook: 'Fall-off-the-bone ribs with a side',
    serves: '1',
    box: ['Slow-cooked beef short ribs in a savoury glaze', RICE_OR_MAC],
  },
  [LEG_OF_LAMB]: {
    hook: 'A whole leg of lamb with rice',
    serves: '6 to 8',
    box: ['1 whole bone-in leg of lamb (raan), slow-roasted', 'Spiced basmati rice'],
  },
  [PLATTER]: {
    hook: 'A whole leg, two shanks and a whole chicken',
    serves: 'a big group',
    box: ['Rice', 'Salad', 'Mutton jus'],
    free: { drumsticks: 4, potatoes: 2 },
    parts: [
      { dishId: LEG_OF_LAMB, quantity: 1, label: '1 whole leg of lamb' },
      { dishId: TWO_SHANKS, quantity: 1, label: '2 lamb shanks' },
      { dishId: FULL_CHICKEN, quantity: 1, label: '1 whole roasted chicken' },
    ],
  },
  [RICE]: {
    hook: 'A personal bowl of golden basmati',
    serves: '1',
    box: ['1 bowl of basmati rice with cardamom, cumin, cloves and ghee'],
  },
  [MAC]: {
    hook: 'Baked with aged cheddar and gouda',
    serves: '1',
    box: ['1 portion of baked mac & cheese with a crispy toasted topping'],
  },
  [JUS]: {
    hook: 'Rich meat jus to pour over your meal',
    box: ['1 portion of meat jus'],
  },
  [DRUMSTICK]: {
    hook: 'One baked chicken drumstick',
    box: ['1 baked chicken drumstick'],
  },
  [POTATO]: {
    hook: 'One potato baked with butter',
    box: ['1 butter baked potato'],
  },
};

export function dishPackage(dishId: string | null | undefined): DishPackage | null {
  const id = String(dishId || '');
  return PACKAGES[id === 'rtom-lamb-shank' ? SHANK : id] || null;
}

export type Freebie = { icon: string; count: number; name: string; amount: number };

/** The free extras in the box, such as 2 "baked drumsticks" worth $6. Empty when there are none. */
export function dishFreebies(dishId: string | null | undefined): Freebie[] {
  const free = dishPackage(dishId)?.free;
  if (!free) return [];
  return (Object.keys(FREE_EXTRAS) as Array<keyof typeof FREE_EXTRAS>).flatMap((key) => {
    const extra = FREE_EXTRAS[key];
    const count = free[key] || 0;
    return count
      ? [{ icon: extra.icon, count, name: count === 1 ? extra.one : extra.many, amount: count * extra.value }]
      : [];
  });
}

/** "+ FREE 2 baked drumsticks & 1 butter baked potato" for the menu cards, or null when the dish has none. */
export function freebieText(dishId: string | null | undefined): string | null {
  const freebies = dishFreebies(dishId);
  return freebies.length ? `+ FREE ${freebies.map((freebie) => `${freebie.count} ${freebie.name}`).join(' & ')}` : null;
}

export type DishValue = {
  lines: Array<{ label: string; amount: number; free: boolean }>;
  total: number;
};

/**
 * What everything in the box is worth, line by line, from today's menu prices.
 * Null when a part is not on the live menu, or the total is not above the price.
 */
export function dishValue(
  dishId: string | null | undefined,
  price: number,
  priceOf: (dishId: string) => number | null | undefined,
): DishValue | null {
  const pkg = dishPackage(dishId);
  if (!pkg?.parts) return null;
  const lines: DishValue['lines'] = [];
  for (const part of pkg.parts) {
    const partPrice = Number(priceOf(part.dishId) || 0);
    if (partPrice <= 0) return null;
    lines.push({ label: part.label, amount: partPrice * part.quantity, free: false });
  }
  for (const freebie of dishFreebies(dishId)) {
    lines.push({ label: `${freebie.count} ${freebie.name}`, amount: freebie.amount, free: true });
  }
  const total = Math.round(lines.reduce((sum, line) => sum + line.amount, 0) * 100) / 100;
  return total > price ? { lines, total } : null;
}

export type BoxRow = { label: string; amount?: number; free?: boolean };

/**
 * The box as one list: priced food first, then the free extras, then what is
 * included without a price. Amounts are left out when there is no value to show.
 */
export function boxRows(dishId: string | null | undefined, value: DishValue | null): BoxRow[] {
  const pkg = dishPackage(dishId);
  if (!pkg) return [];
  const priced: BoxRow[] = value
    ? value.lines
    : [
        ...(pkg.parts || []).map((part) => ({ label: part.label })),
        ...dishFreebies(dishId).map(({ count, name, amount }) => ({ label: `${count} ${name}`, amount, free: true })),
      ];
  return [...priced, ...pkg.box.map((label) => ({ label }))];
}

export type ShankDeal = { each: number; regular: number; saveEach: number; saveTotal: number };

/**
 * What one shank costs in a multi-shank deal, next to the price of a single
 * plate. Null for other dishes, and when the deal is no cheaper per shank.
 */
export function shankDeal(
  dishId: string | null | undefined,
  price: number,
  priceOf: (dishId: string) => number | null | undefined,
): ShankDeal | null {
  const parts = dishPackage(dishId)?.parts;
  if (parts?.length !== 1 || parts[0].dishId !== SHANK || parts[0].quantity < 2) return null;
  const count = parts[0].quantity;
  const regular = Number(priceOf(SHANK) || 0);
  const cents = (amount: number) => Math.round(amount * 100) / 100;
  const each = cents(price / count);
  if (price <= 0 || each >= regular) return null;
  return { each, regular, saveEach: cents(regular - each), saveTotal: cents(regular * count - price) };
}

/** "$199" or "$29.99": no cents when there are none. */
export function shortPrice(amount: number): string {
  return `$${Number.isInteger(amount) ? amount : amount.toFixed(2)}`;
}
