// Website dish slug -> Supabase dish UUID (brand: 'rtom'). Not secret; shared by the browser and api/.
export const SUPABASE_DISH_MAP: Record<string, string> = {
  'rtom-lamb-shank': '8626cb5f-58d5-4317-ab52-4b1726b10fd0',
  'rtom-whole-leg-chicken': '0c614cf5-5352-4dad-aa0d-a603c185e634',
  'rtom-leg-of-lamb': '64726a02-6fbd-4096-957e-cc0a0282707d',
  'rtom-beef-short-ribs-mac': '7b6b96b3-9b0a-4000-85b7-856a5b6198ff',
  'rtom-brisket-mac': '9b2a25f5-fd56-40ba-b092-befed1182f24',
  'rtom-beef-shank-mac': '0b33ac6d-c6e5-4801-879d-953f0309950f',
  'rtom-extra-rice': '5a112f1a-1c85-49be-b296-94c385f03cd8',
  'rtom-extra-mac': '58b36edf-8cc6-46b4-bff9-566ea8da95dc',
  'rtom-garlic-toum': '1b90444e-d30a-4741-8b82-e19352e625ae',
  'rtom-meat-jus': '16e71154-5834-4db4-9e41-93aebd888cfe',
  'rtom-baked-drumstick': '3f6a1c52-8d0e-4b7a-9c41-20261224d001',
  'rtom-butter-baked-potato': '3f6a1c52-8d0e-4b7a-9c41-20261224b001',
};

/**
 * The single $34 shank plate, which has its own page and app link. Matched by
 * id, not name, so other shank dishes (two shanks, the 4-pack) stay separate.
 */
export function isSingleShankPlate(dish: { id: string }): boolean {
  return dish.id === 'rtom-lamb-shank' || dish.id === SUPABASE_DISH_MAP['rtom-lamb-shank'];
}

/** Photo of the $34 plate, the same one the live menu uses. */
export const SHANK_PHOTO =
  'https://files.leadconnectorhq.com/file/6b2c97e12af8f74da2db7f26/rtom-ed-marketplace-shank.jpg';

const SHANK_OFFER_IDS = new Set([
  'rtom-lamb-shank',
  SUPABASE_DISH_MAP['rtom-lamb-shank'],
  '2b59c7a4-6e13-4d8f-9a20-20261224f002', // two shanks
  '7d0c5b1e-4a52-4f0e-9c31-20261231f004', // 4-shank pack
]);

/** The shank photos are portrait, so they get taller boxes to keep every shank in view. */
export function isShankOffer(dish: { id: string }): boolean {
  return SHANK_OFFER_IDS.has(dish.id);
}
