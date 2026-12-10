// Serve photos through Vercel's image optimizer: resized to the size shown and
// converted to WebP, so phones download ~50-100 KB instead of 200 KB-1.4 MB.
const SIZES = [256, 640, 1080] as const;
type Size = (typeof SIZES)[number];

export function optimizedImage(url: string | undefined | null, width: Size): string {
  if (!url) return '';
  if (typeof window !== 'undefined') {
    const host = window.location.hostname;
    if (host === 'localhost' || host === '127.0.0.1') return url;
  }
  if (url.startsWith('data:') || url.startsWith('/_vercel/')) return url;
  return `/_vercel/image?url=${encodeURIComponent(url)}&w=${width}&q=70`;
}
