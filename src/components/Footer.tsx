import React from 'react';
import { OPENING_HOURS } from '../lib/siteInfo';
import { BUSINESS_PHONE_DISPLAY, BUSINESS_TEL, BUSINESS_WHATSAPP } from '../lib/constants';

const SOCIAL_LINKS = [
  { label: 'Facebook', href: 'https://www.facebook.com/profile.php?id=103979088004411' },
  { label: 'Instagram', href: 'https://www.instagram.com/rtombbq' },
  { label: 'TikTok', href: 'https://www.tiktok.com/@rtombbq' },
];

type FooterProps = {
  onNavigateSection: (sectionId: string) => void;
};

export const Footer: React.FC<FooterProps> = ({ onNavigateSection }) => {
  return (
    <footer
      style={{
        background: '#1A1918',
        borderTop: '3px solid var(--color-rust)',
        padding: '70px 0 35px',
        color: '#D8D4C7',
      }}
    >
      <div className="container">
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))',
            gap: 48,
            marginBottom: 48,
          }}
        >
          {/* Brand Info */}
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: 14, marginBottom: 18 }}>
              <img
                src="/rtom-icon-512.png"
                alt="RTOM Barbecue Logo"
                style={{
                  width: 48,
                  height: 48,
                  borderRadius: '50%',
                  border: '2px solid var(--color-rust)',
                }}
              />
              <div>
                <div
                  style={{
                    fontFamily: 'var(--font-woodcut)',
                    fontSize: '1.6rem',
                    letterSpacing: '0.06em',
                    color: '#FFFFFF',
                    lineHeight: 1,
                  }}
                >
                  RTOM BARBECUE
                </div>
                <div
                  style={{
                    fontFamily: 'var(--font-heading)',
                    fontSize: '0.72rem',
                    color: 'var(--color-rust)',
                    letterSpacing: '0.12em',
                    textTransform: 'uppercase',
                  }}
                >
                  100% HALAL BBQ
                </div>
              </div>
            </div>

            <p
              style={{
                fontFamily: 'var(--font-body)',
                fontSize: '0.92rem',
                lineHeight: 1.7,
                color: '#BDB9AC',
                marginBottom: 20,
              }}
            >
              Braised lamb shank over biryani rice and more 100% halal BBQ plates, delivered fresh and piping hot across Edmonton.
            </p>

            <div style={{ fontFamily: 'var(--font-heading)', fontSize: '0.95rem', color: '#FFFFFF', letterSpacing: '0.04em' }}>
              📞 CALL DIRECT: <a href={BUSINESS_TEL} style={{ color: 'var(--color-rust)', fontWeight: 700, textDecoration: 'none' }}>{BUSINESS_PHONE_DISPLAY}</a>
            </div>

            <nav aria-label="RTOM BBQ on social media" style={{ display: 'flex', gap: 16, flexWrap: 'wrap', marginTop: 16 }}>
              {SOCIAL_LINKS.map((link) => (
                <a
                  key={link.label}
                  href={link.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  style={{ ...footerLinkStyle, color: '#FFFFFF', borderBottom: '1px solid var(--color-rust)' }}
                >
                  {link.label}
                </a>
              ))}
            </nav>
          </div>

          {/* Quick Navigation */}
          <div>
            <h4
              style={{
                fontSize: '1.25rem',
                color: '#FFFFFF',
                marginBottom: 20,
                letterSpacing: '0.06em',
              }}
            >
              QUICK NAVIGATION
            </h4>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
              <button onClick={() => onNavigateSection('hero')} style={footerLinkStyle}>
                QUICK LINKS
              </button>
              <button onClick={() => onNavigateSection('menu')} style={footerLinkStyle}>
                OUR MENU
              </button>
              <button onClick={() => onNavigateSection('catering')} style={footerLinkStyle}>
                BBQ CATERING ESTIMATOR
              </button>
              <button onClick={() => onNavigateSection('story')} style={footerLinkStyle}>
                OUR PROMISE
              </button>
              <a
                href="https://app.rtombbq.ca"
                target="_blank"
                rel="noopener noreferrer"
                style={{ ...footerLinkStyle, color: 'var(--color-rust)', fontWeight: 700 }}
              >
                📱 ORDER ON APP (APP.RTOMBBQ.CA) ➔
              </a>
            </div>
          </div>

          {/* Smokehouse Hours & Zones */}
          <div>
            <h4
              style={{
                fontSize: '1.25rem',
                color: '#FFFFFF',
                marginBottom: 20,
                letterSpacing: '0.06em',
              }}
            >
              DELIVERY & COVERAGE
            </h4>
            <div style={{ fontSize: '0.9rem', fontFamily: 'var(--font-body)', display: 'flex', flexDirection: 'column', gap: 10, color: '#BDB9AC' }}>
              <div>
                <strong style={{ color: '#FFFFFF', fontFamily: 'var(--font-heading)', textTransform: 'uppercase' }}>Daily Service:</strong>
                {OPENING_HOURS.map((line) => (
                  <div key={line}>{line}</div>
                ))}
                <div>Same-day lamb shank orders by 5:00 PM</div>
              </div>
              <div>
                <strong style={{ color: '#FFFFFF', fontFamily: 'var(--font-heading)', textTransform: 'uppercase' }}>Delivery Areas:</strong>
                <div>Edmonton</div>
              </div>
              <div>
                <strong style={{ color: '#FFFFFF', fontFamily: 'var(--font-heading)', textTransform: 'uppercase' }}>Catering Advance Notice:</strong>
                <div>Minimum 48 hours notice for catering</div>
              </div>
            </div>
          </div>
        </div>

        {/* Bottom Bar */}
        <div
          style={{
            borderTop: '1px solid rgba(255, 255, 255, 0.1)',
            paddingTop: 24,
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            flexWrap: 'wrap',
            gap: 12,
            fontSize: '0.82rem',
            color: '#8E8A83',
            fontFamily: 'var(--font-sans)',
          }}
        >
          <div>
            © {new Date().getFullYear()} RTOM Barbecue. 100% Halal Certified. Built with pride.
          </div>
          <div style={{ display: 'flex', gap: 20 }}>
            <a href={BUSINESS_TEL} style={{ color: 'inherit' }}>Call {BUSINESS_PHONE_DISPLAY}</a>
            <a href={BUSINESS_WHATSAPP} target="_blank" rel="noopener noreferrer" style={{ color: 'inherit' }}>
              Contact us on WhatsApp
            </a>
          </div>
        </div>
      </div>
    </footer>
  );
};

const footerLinkStyle: React.CSSProperties = {
  background: 'none',
  border: 'none',
  color: '#D8D4C7',
  fontFamily: 'var(--font-heading)',
  fontSize: '0.92rem',
  fontWeight: 600,
  letterSpacing: '0.06em',
  textAlign: 'left',
  padding: 0,
  cursor: 'pointer',
  textTransform: 'uppercase',
  textDecoration: 'none',
  transition: 'color 0.15s ease',
};
