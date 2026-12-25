export const BUSINESS_PHONE_DISPLAY = '(825) 250-8534';
export const BUSINESS_PHONE_RAW = '18252508534';
export const BUSINESS_TEL = 'tel:18252508534';
export const BUSINESS_WHATSAPP = 'https://wa.me/18252508534';

export const GOOGLE_MAPS_DEFAULT_KEY = 'AIzaSyDEGz9diqH7nTTkWWpuIhlQGrkqyCYGSb8';

export const RTOM_APP_URL = 'https://app.rtombbq.ca';

/** `extras` is the platter the customer built (see platter.ts); the app puts it straight in the cart. */
export function getAppDishUrl(dishId?: string, extras?: string): string {
  if (!dishId) return RTOM_APP_URL;
  const url = `${RTOM_APP_URL}/?dish=${encodeURIComponent(dishId)}`;
  return extras === undefined ? url : `${url}&extras=${encodeURIComponent(extras)}`;
}
