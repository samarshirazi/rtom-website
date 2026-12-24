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
  box: string[];
  /** The same food bought as separate menu items, used for the "ordered separately" price. */
  separately?: Array<{ dishId: string; quantity: number }>;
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

const RICE_OR_MAC = 'Your choice of spiced basmati rice or mac & cheese';

const PACKAGES: Record<string, DishPackage> = {
  [SHANK]: {
    hook: 'A full plate: whole shank, rice, sauce and salad',
    serves: '1',
    box: ['1 whole bone-in lamb shank, slow-braised', 'Spiced biryani rice', 'Sauce', 'Salad'],
  },
  [TWO_SHANKS]: {
    hook: 'Two full plates with rice, sauce and salad',
    serves: '2',
    box: [
      '2 whole bone-in lamb shanks, slow-braised',
      '2 portions of biryani rice',
      'Sauce with each shank',
      'Salad with each shank',
    ],
    separately: [{ dishId: SHANK, quantity: 2 }],
  },
  [SHANK_PACK]: {
    hook: 'Four shanks with rice, sauce and salad',
    serves: '4',
    box: ['4 braised lamb shanks', 'Biryani rice', 'Sauce', 'Salad'],
    separately: [{ dishId: SHANK, quantity: 4 }],
  },
  [TWO_QUARTERS]: {
    hook: 'Two leg-and-thigh quarters with a side',
    box: ['2 roasted quarter chickens (leg and thigh), marinated 24 hours', RICE_OR_MAC],
  },
  [HALF_CHICKEN]: {
    hook: 'Half a roasted chicken with a side',
    serves: '1 to 2',
    box: ['Half a roasted chicken in our spice rub', RICE_OR_MAC],
  },
  [FULL_CHICKEN]: {
    hook: 'A whole roasted chicken with a side',
    serves: '2 to 4',
    box: ['1 whole roasted chicken', RICE_OR_MAC],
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
    box: ['1 whole leg of lamb', '2 lamb shanks', '1 whole roasted chicken', 'Rice', 'Salad', 'Mutton jus'],
    separately: [
      { dishId: LEG_OF_LAMB, quantity: 1 },
      { dishId: TWO_SHANKS, quantity: 1 },
      { dishId: FULL_CHICKEN, quantity: 1 },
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
};

export function dishPackage(dishId: string | null | undefined): DishPackage | null {
  const id = String(dishId || '');
  return PACKAGES[id === 'rtom-lamb-shank' ? SHANK : id] || null;
}

/**
 * What the same food costs today as separate menu items. Null when any part is
 * not on the live menu, or when the package is not actually cheaper.
 */
export function separatePrice(
  dishId: string | null | undefined,
  price: number,
  priceOf: (dishId: string) => number | null | undefined,
): number | null {
  const parts = dishPackage(dishId)?.separately;
  if (!parts) return null;
  let total = 0;
  for (const part of parts) {
    const partPrice = Number(priceOf(part.dishId) || 0);
    if (partPrice <= 0) return null;
    total += partPrice * part.quantity;
  }
  return total > price ? total : null;
}

/** "$199" or "$29.99": no cents when there are none. */
export function shortPrice(amount: number): string {
  return `$${Number.isInteger(amount) ? amount : amount.toFixed(2)}`;
}
