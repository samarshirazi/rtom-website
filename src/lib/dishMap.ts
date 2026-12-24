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
};

/**
 * The single $34 shank plate, which has its own page and app link. Matched by
 * id, not name, so other shank dishes (two shanks, the 4-pack) stay separate.
 */
export function isSingleShankPlate(dish: { id: string }): boolean {
  return dish.id === 'rtom-lamb-shank' || dish.id === SUPABASE_DISH_MAP['rtom-lamb-shank'];
}
