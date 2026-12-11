import { useEffect, useState } from 'react';
import { BUSINESS_PHONE_DISPLAY, BUSINESS_TEL } from '../lib/constants';

const BASE_BOTTOM = 90; // 20 px edge + 58 px chat bubble + 12 px gap

/** While the chat's "Have a question?" greeting is showing, sit just above it. */
function useBottomOffset(): number {
  const [bottom, setBottom] = useState(BASE_BOTTOM);
  useEffect(() => {
    const check = () => {
      const prompt = document
        .querySelector('chat-widget')
        ?.shadowRoot?.querySelector('.lc_text-widget--prompt');
      const r = prompt?.getBoundingClientRect();
      const next = r && r.height > 0 ? Math.max(BASE_BOTTOM, Math.round(window.innerHeight - r.top + 12)) : BASE_BOTTOM;
      setBottom((prev) => (prev === next ? prev : next));
    };
    const id = window.setInterval(check, 700);
    return () => window.clearInterval(id);
  }, []);
  return bottom;
}

/**
 * Round call icon that floats bottom-right, stacked above the GHL chat bubble
 * (the bubble is 58 px, 20 px from the right and bottom edges).
 */
export function FloatingCallButton() {
  const bottom = useBottomOffset();
  return (
    <a
      href={BUSINESS_TEL}
      className="floating-call-btn"
      style={{ bottom }}
      aria-label={`Call to order ${BUSINESS_PHONE_DISPLAY}`}
      title={`Call to order ${BUSINESS_PHONE_DISPLAY}`}
    >
      <svg width="26" height="26" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
        <path d="M6.62 10.79a15.05 15.05 0 0 0 6.59 6.59l2.2-2.2a1 1 0 0 1 1.02-.24c1.12.37 2.33.57 3.57.57a1 1 0 0 1 1 1V20a1 1 0 0 1-1 1C10.61 21 3 13.39 3 4a1 1 0 0 1 1-1h3.5a1 1 0 0 1 1 1c0 1.25.2 2.45.57 3.57a1 1 0 0 1-.25 1.02l-2.2 2.2z" />
      </svg>
      <style>{`
        .floating-call-btn {
          position: fixed;
          right: 20px;
          width: 58px;
          height: 58px;
          border-radius: 50%;
          background: #1A1918;
          color: #D4A64A;
          border: 2px solid #D4A64A;
          box-sizing: border-box;
          display: flex;
          align-items: center;
          justify-content: center;
          box-shadow: 0 4px 14px rgba(0, 0, 0, 0.25);
          z-index: 900; /* under modals and the cart (1000) */
          text-decoration: none;
          transition: transform 0.15s ease, bottom 0.2s ease;
        }
        .floating-call-btn:hover { transform: scale(1.06); }
        .floating-call-btn:focus-visible { outline: 3px solid #E04F16; outline-offset: 3px; }
      `}</style>
    </a>
  );
}
