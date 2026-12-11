// GoHighLevel chat widget (RTOM BBQ sub-account), so website chats land in
// RTOM BBQ's Conversations inbox. The widget id is public (it ships in the page
// anyway); VITE_GHL_CHAT_WIDGET_ID can override it. Widget: "RTOM BBQ live chat".

const WIDGET_ID = String(import.meta.env.VITE_GHL_CHAT_WIDGET_ID || '6b1b6b9fdf2733e314991b2b').trim();

export function loadChatWidget(): void {
  if (!WIDGET_ID || typeof document === 'undefined') return;
  // The one-dish page has its own sticky order bar at the bottom of the screen.
  if (window.location.pathname.startsWith('/lamb-shank')) return;
  if (document.querySelector('script[data-widget-id]')) return;
  const script = document.createElement('script');
  script.src = 'https://widgets.leadconnectorhq.com/loader.js';
  script.async = true;
  script.setAttribute('data-resources-url', 'https://widgets.leadconnectorhq.com/chat-widget/loader.js');
  script.setAttribute('data-widget-id', WIDGET_ID);
  document.body.appendChild(script);
}
