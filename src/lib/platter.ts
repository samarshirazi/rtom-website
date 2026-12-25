/**
 * "Taste of RTOM", the platter the customer builds on top of a full set.
 * The menu holds the prices: the dish price is the full set (its discount
 * included), and each extra is an option in the dish's quantity group, matched
 * here by `optionId`. The prices below only fill in for an option that is off.
 * The website and the app each hold a copy; keep the two in step:
 * rtom-website src/lib/platter.ts, delivery-guru web/src/utils/platter.ts.
 */
export const PLATTER_ID = '4e9a9f93-b065-4621-8378-20261225f229';

/** The $199 BBQ Platter it replaced. Old links to it open the new platter. */
export const OLD_PLATTER_ID = '4e9a9f93-b065-4621-8378-059d39a4cb47';

export type PlatterItem = {
  id: string;
  name: string;
  optionId: string;
  price: number;
  /** How many the full set holds; the customer can't go below it. */
  inBox: number;
  /** False when its option is off on the menu, so no more can be added. */
  canAdd: boolean;
};

const item = (id: string, name: string, option: string, price: number, inBox: number): PlatterItem => ({
  id,
  name,
  optionId: `4e9a9f93-b065-4621-8378-20261225e${option}`,
  price,
  inBox,
  canAdd: false,
});

const MEATS = [
  item('leg', 'Whole leg of lamb', '001', 139, 1),
  item('shank', 'Lamb shank', '002', 22, 2),
  item('chicken', 'Whole roasted chicken', '003', 49, 1),
  item('ribs', 'Beef short ribs', '004', 35, 1),
  item('chicken-leg', 'Whole chicken leg', '005', 13, 0),
];

/** Portions on top of the rice, salad, jus and pickled onions that come with every platter. */
const SIDES = [
  item('rice', 'Extra rice', '006', 3.5, 0),
  item('jus', 'Extra jus', '007', 1.5, 0),
  item('onions', 'Extra pickled onions', '008', 1.5, 0),
];

const ITEMS = [...MEATS, ...SIDES];

export const PLATTER_MAX_QTY = 20;

/** How many of each item, by item id, counting what the full set holds. */
export type PlatterChoice = Record<string, number>;

export type PlatterMenu = { meats: PlatterItem[]; sides: PlatterItem[] };

/** The items as the menu sells them now. `optionPrices` is price by option id. */
export function platterMenu(optionPrices: Map<string, number>): PlatterMenu {
  const live = (list: PlatterItem[]) =>
    list
      .map((entry) => ({
        ...entry,
        price: optionPrices.get(entry.optionId) ?? entry.price,
        canAdd: optionPrices.has(entry.optionId),
      }))
      .filter((entry) => entry.canAdd || entry.inBox > 0);
  return { meats: live(MEATS), sides: live(SIDES) };
}

const extrasOf = (choice: PlatterChoice, entry: PlatterItem) =>
  Math.min(PLATTER_MAX_QTY, Math.max(entry.inBox, Math.floor(choice[entry.id] || 0))) - entry.inBox;

export type PlatterPrice = {
  total: number;
  /** The same food priced item by item, without the full-set discount. */
  itemTotal: number;
};

/** The full set costs `fullSetPrice`, and anything on top adds its item price (Samar, Dec 25 2026). */
export function platterPrice(choice: PlatterChoice, fullSetPrice: number, menu: PlatterMenu): PlatterPrice {
  const items = [...menu.meats, ...menu.sides];
  const extras = items.reduce((sum, entry) => sum + extrasOf(choice, entry) * entry.price, 0);
  return {
    total: fullSetPrice + extras,
    itemTotal: extras + items.reduce((sum, entry) => sum + entry.inBox * entry.price, 0),
  };
}

/** The choice as the cart and the order hold it: one option id for every extra. */
export function platterOptionIds(choice: PlatterChoice): string[] {
  return ITEMS.flatMap((entry) => Array<string>(extrasOf(choice, entry)).fill(entry.optionId));
}

/** The full set plus the extras behind these option ids. */
export function platterFromOptionIds(optionIds: string[]): PlatterChoice {
  return Object.fromEntries(
    ITEMS.map((entry) => [entry.id, entry.inBox + optionIds.filter((id) => id === entry.optionId).length]),
  );
}

/** The extras as the website hands them to the app in a link, such as "shank:2,rice:1". */
export function platterToParam(choice: PlatterChoice): string {
  return ITEMS.filter((entry) => extrasOf(choice, entry) > 0)
    .map((entry) => `${entry.id}:${extrasOf(choice, entry)}`)
    .join(',');
}

/** Reads that link back. Anything it does not know is left out. */
export function platterFromParam(param: string): PlatterChoice {
  const extras = new Map(param.split(',').map((part) => part.split(':') as [string, string | undefined]));
  return Object.fromEntries(
    ITEMS.map((entry) => {
      const count = Math.floor(Number(extras.get(entry.id))) || 0;
      return [entry.id, Math.min(PLATTER_MAX_QTY, entry.inBox + Math.max(0, count))];
    }),
  );
}
