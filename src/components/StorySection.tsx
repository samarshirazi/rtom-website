import { BUSINESS_WHATSAPP } from '../lib/constants';
import React from 'react';

export const StorySection: React.FC = () => {
  return (
    <>
      {/* 1. Franklin BBQ Iconic Full-Width Seafoam Turquoise Band */}
      <section
        id="story"
        style={{
          background: 'var(--bg-seafoam)',
          padding: '90px 0',
          color: '#FFFFFF',
        }}
      >
        <div className="container">
          <div
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))',
              gap: 54,
              alignItems: 'center',
            }}
          >
            {/* Left: Rounded Smokehouse Photo Card */}
            <div style={{ position: 'relative' }}>
              <div
                style={{
                  borderRadius: 'var(--radius-xl)',
                  overflow: 'hidden',
                  boxShadow: '0 18px 40px rgba(0, 0, 0, 0.22)',
                  border: '4px solid rgba(255, 255, 255, 0.35)',
                }}
              >
                <img
                  src="https://images.unsplash.com/photo-1544025162-d76694265947?auto=format&fit=crop&w=800&q=70"
                  alt="RTOM BBQ halal plates"
                  style={{
                    width: '100%',
                    height: '460px',
                    objectFit: 'cover',
                    display: 'block',
                  }}
                />
              </div>
            </div>

            {/* Right: Woodcut Headline & Editorial Serif Story */}
            <div>
              <div
                style={{
                  display: 'inline-block',
                  background: 'rgba(0, 0, 0, 0.2)',
                  padding: '6px 14px',
                  borderRadius: 'var(--radius-sm)',
                  fontSize: '0.78rem',
                  fontFamily: 'var(--font-heading)',
                  letterSpacing: '0.12em',
                  textTransform: 'uppercase',
                  marginBottom: 18,
                }}
              >
                🔥 OUR PROMISE
              </div>

              <h2
                style={{
                  fontFamily: 'var(--font-woodcut)',
                  fontSize: 'clamp(2rem, 3.8vw, 3.2rem)',
                  lineHeight: 1.12,
                  color: '#FFFFFF',
                  marginBottom: 22,
                  letterSpacing: '0.04em',
                }}
              >
                AT RTOM BBQ, WE BELIEVE A GREAT MEAL SHOULD BE EASY TO GET, HOT AT YOUR DOOR, AND 100% HALAL.
              </h2>

              <p
                style={{
                  fontFamily: 'var(--font-serif)',
                  fontSize: '1.1rem',
                  lineHeight: 1.8,
                  color: '#F4F1E8',
                  marginBottom: 20,
                }}
              >
                Our star is the braised lamb shank over biryani rice: fall-off-the-bone tender, generously portioned, and only $34. Order in the RTOM app, pay by card, and we deliver it hot across Edmonton, the same day if you order by 3 PM.
              </p>

              <p
                style={{
                  fontFamily: 'var(--font-serif)',
                  fontSize: '1.05rem',
                  lineHeight: 1.75,
                  color: 'rgba(244, 241, 232, 0.9)',
                  marginBottom: 32,
                }}
              >
                Delivery is $7 on one single main and free on two or more. Questions?{' '}
                <a href={BUSINESS_WHATSAPP} target="_blank" rel="noopener noreferrer" style={{ color: 'inherit', fontWeight: 700, textDecoration: 'underline' }}>
                  Message us on WhatsApp
                </a>{' '}
                and a real person will answer.
              </p>

              {/* Badges on Seafoam Band */}
              <div style={{ display: 'flex', gap: 16, flexWrap: 'wrap' }}>
                <div
                  style={{
                    background: 'rgba(255, 255, 255, 0.18)',
                    backdropFilter: 'blur(6px)',
                    border: '1px solid rgba(255, 255, 255, 0.35)',
                    padding: '12px 20px',
                    borderRadius: 'var(--radius-sm)',
                  }}
                >
                  <div style={{ fontFamily: 'var(--font-heading)', fontWeight: 700, fontSize: '1.1rem', textTransform: 'uppercase' }}>
                    100% Halal Certified
                  </div>
                  <div style={{ fontSize: '0.8rem', opacity: 0.9 }}>Strictly hand-slaughtered premium meats</div>
                </div>

                <div
                  style={{
                    background: 'rgba(255, 255, 255, 0.18)',
                    backdropFilter: 'blur(6px)',
                    border: '1px solid rgba(255, 255, 255, 0.35)',
                    padding: '12px 20px',
                    borderRadius: 'var(--radius-sm)',
                  }}
                >
                  <div style={{ fontFamily: 'var(--font-heading)', fontWeight: 700, fontSize: '1.1rem', textTransform: 'uppercase' }}>
                    Same-Day Delivery
                  </div>
                  <div style={{ fontSize: '0.8rem', opacity: 0.9 }}>Order by 3 PM, delivered hot across Edmonton</div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

    </>
  );
};
