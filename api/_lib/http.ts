// Small helpers shared by the api/ functions.

export function json(data: unknown, status = 200, headers: Record<string, string> = {}): Response {
  return new Response(JSON.stringify(data), {
    status,
    headers: { 'Content-Type': 'application/json', ...headers },
  });
}

export async function readJson(request: Request, maxBytes = 20_000): Promise<any | null> {
  const text = await request.text().catch(() => '');
  if (!text || text.length > maxBytes) return null;
  try {
    return JSON.parse(text);
  } catch {
    return null;
  }
}

export const str = (v: unknown, max = 500): string => String(v ?? '').slice(0, max);
export const num = (v: unknown): number => {
  const n = Number(v);
  return Number.isFinite(n) ? n : 0;
};

/**
 * Supabase auth headers for a server key. Works with both the legacy service_role JWT
 * and the new `sb_secret_...` keys (those go in `apikey` only, never as a Bearer token).
 */
export function supabaseHeaders(key: string): Record<string, string> {
  return key.startsWith('eyJ') ? { apikey: key, Authorization: `Bearer ${key}` } : { apikey: key };
}
