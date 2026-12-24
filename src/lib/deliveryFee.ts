import { SUPABASE_DISH_MAP } from './dishMap';

/**
 * $7 when the order holds only one single main, free for two or more mains or
 * any deal or group dish (Samar, Dec 24 2026). Same rule the app charges by:
 * delivery-guru api/_lib/rtom-delivery.ts. Keep the two dish lists in step.
 */
export const SINGLE_MAIN_DELIVERY_FEE = 7;

const SINGLE_MAIN_IDS = new Set([
  'rtom-lamb-shank',
  SUPABASE_DISH_MAP['rtom-lamb-shank'],
  '0c614cf5-5352-4dad-aa0d-a603c185e634', // Quarter Chicken
  'a9b8cb72-574f-4855-9c65-85f12e1048d5', // Half Chicken
  SUPABASE_DISH_MAP['rtom-beef-short-ribs-mac'],
]);

const SIDE_IDS = new Set([
  SUPABASE_DISH_MAP['rtom-extra-rice'],
  SUPABASE_DISH_MAP['rtom-extra-mac'],
  SUPABASE_DISH_MAP['rtom-meat-jus'],
]);

export function deliveryFeeFor(
  items: Array<{ dishId: string; quantity: number; selectedOptions?: unknown }>,
): number {
  let singleMains = 0;
  for (const item of items) {
    if (SIDE_IDS.has(item.dishId)) continue;
    if (!SINGLE_MAIN_IDS.has(item.dishId)) return 0;
    // "Add Extra Quarter Chicken" makes the plate two mains.
    const hasExtra = /extra quarter/i.test(JSON.stringify(item.selectedOptions ?? ''));
    singleMains += hasExtra ? item.quantity * 2 : item.quantity;
  }
  return singleMains >= 2 ? 0 : SINGLE_MAIN_DELIVERY_FEE;
}
