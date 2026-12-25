import React from 'react';
import { BUSINESS_TEL, getAppDishUrl } from '../lib/constants';
import { OPENING_HOURS } from '../lib/siteInfo';
import { useSameDayClosed } from '../lib/sameDay';

type HeroSectionProps = {
  onExploreMenu: () => void;
  onOpenCatering: () => void;
};

export const HeroSection: React.FC<HeroSectionProps> = ({
  onExploreMenu,
  onOpenCatering,
}) => {
  const sameDayClosed = useSameDayClosed();
  return (
    <section id="hero" style={{ background: 'var(--bg-cream)' }}>
      {/* 1. Edge-to-Edge Top-Down Smokehouse Platter Hero */}
      <div
        style={{
          position: 'relative',
          width: '100%',
          height: 'clamp(320px, 50vw, 560px)',
          overflow: 'hidden',
          backgroundColor: '#1E1D1B',
        }}
      >
        <img
          src="https://images.unsplash.com/photo-1555939594-58d7cb561ad1?auto=format&fit=crop&w=1200&h=700&q=60&fm=webp"
          srcSet="https://images.unsplash.com/photo-1555939594-58d7cb561ad1?auto=format&fit=crop&w=800&h=600&q=60&fm=webp 800w, https://images.unsplash.com/photo-1555939594-58d7cb561ad1?auto=format&fit=crop&w=1200&h=700&q=60&fm=webp 1200w"
          sizes="100vw"
          fetchPriority="high"
          alt="RTOM BBQ Platter"
          style={{
            width: '100%',
            height: '100%',
            objectFit: 'cover',
            objectPosition: 'center',
            display: 'block',
          }}
        />
        <div
          style={{
            position: 'absolute',
            inset: 0,
            background: 'linear-gradient(to bottom, rgba(0,0,0,0.15) 0%, rgba(0,0,0,0.4) 100%)',
          }}
        />
        <div
          style={{
            position: 'absolute',
            bottom: 24,
            left: 24,
            background: 'rgba(26, 25, 24, 0.85)',
            backdropFilter: 'blur(8px)',
            color: '#FFFFFF',
            padding: '8px 16px',
            borderRadius: 'var(--radius-sm)',
            fontSize: '0.8rem',
            fontFamily: 'var(--font-heading)',
            letterSpacing: '0.08em',
            textTransform: 'uppercase',
          }}
        >
          🔥 100% Halal BBQ • Delivered Hot Across Edmonton
        </div>
      </div>

      {/* 2. Franklin BBQ Iconic Statement Press Quote Banner */}
      <div className="franklin-quote-banner">
        <div className="container">
          <h2>“FALL-OFF-THE-BONE BRAISED LAMB SHANK OVER BIRYANI RICE, DELIVERED HOT TO YOUR DOOR.”</h2>
          <div className="attribution">— RTOM BBQ • Edmonton</div>
        </div>
      </div>

      {/* 3. Smokehouse Overview & Action Bar */}
      <div style={{ padding: '60px 0 70px', background: 'var(--bg-paper)', borderBottom: '1px solid var(--border-subtle)' }}>
        <div className="container">
          <div style={{ maxWidth: '860px', margin: '0 auto', textAlign: 'center' }}>
            <div
              style={{
                fontFamily: 'var(--font-woodcut)',
                fontSize: 'clamp(2.2rem, 4vw, 3.2rem)',
                lineHeight: 1.15,
                color: 'var(--text-dark)',
                marginBottom: 16,
              }}
            >
              HALAL BBQ, DELIVERED HOT IN EDMONTON
            </div>
            <p
              style={{
                fontFamily: 'var(--font-body)',
                fontSize: '1.12rem',
                color: 'var(--text-charcoal)',
                lineHeight: 1.75,
                marginBottom: 36,
              }}
            >
              Our star dish is the <strong>Braised Lamb Shank over Biryani Rice for $34</strong>: fall-off-the-bone tender, 100% halal, and delivered hot. <strong>{sameDayClosed ? 'Same-day orders closed at 3 PM, order for tomorrow.' : 'Same-day orders welcome until 3 PM.'}</strong> Order in the RTOM app and pay by card in a few taps.
            </p>

            {/* Opening hours */}
            <p style={{ fontFamily: 'var(--font-body)', fontSize: '0.98rem', color: 'var(--text-charcoal)', marginBottom: 28 }}>
              {OPENING_HOURS.map((line, i) => (
                <span key={line} style={{ display: 'block' }}>
                  {i === 0 ? <strong>{line}</strong> : line}
                </span>
              ))}
            </p>

            {/* CTAs: one primary, one secondary, two small equal buttons */}
            <div className="hero-ctas">
              <a
                href={getAppDishUrl('rtom-lamb-shank')}
                target="_blank"
                rel="noopener noreferrer"
                className="btn btn-rust cta-full cta-primary"
              >
                {sameDayClosed ? '📅 Order for Tomorrow • $34' : '🔥 Order Now • $34'}
              </a>
              <button onClick={onExploreMenu} className="btn btn-dark cta-full">
                View Full Menu
              </button>
              <button onClick={onOpenCatering} className="btn btn-outline cta-small">
                🍖 Catering
              </button>
              <a href={BUSINESS_TEL} className="btn btn-outline cta-small" title="Call to order">
                📞 Call Us
              </a>
            </div>

            {/* Smokehouse Feature Badges */}
            <div
              style={{
                display: 'grid',
                gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))',
                gap: 16,
                textAlign: 'left',
              }}
            >
              <div
                className="paper-card"
                style={{
                  padding: '18px',
                  display: 'flex',
                  alignItems: 'center',
                  gap: 12,
                }}
              >
                <span style={{ fontSize: '1.8rem' }}>🥩</span>
                <div>
                  <div style={{ fontFamily: 'var(--font-heading)', fontSize: '0.92rem', fontWeight: 700, textTransform: 'uppercase' }}>
                    100% Halal Certified
                  </div>
                  <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>
                    Hand-selected premium cuts
                  </div>
                </div>
              </div>

              <div
                className="paper-card"
                style={{
                  padding: '18px',
                  display: 'flex',
                  alignItems: 'center',
                  gap: 12,
                }}
              >
                <span style={{ fontSize: '1.8rem' }}>🪵</span>
                <div>
                  <div style={{ fontFamily: 'var(--font-heading)', fontSize: '0.92rem', fontWeight: 700, textTransform: 'uppercase' }}>
                    Artisan Delicacy
                  </div>
                  <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>
                    Fall-off-the-bone tender
                  </div>
                </div>
              </div>

              <div
                className="paper-card"
                style={{
                  padding: '18px',
                  display: 'flex',
                  alignItems: 'center',
                  gap: 12,
                }}
              >
                <span style={{ fontSize: '1.8rem' }}>📅</span>
                <div>
                  <div style={{ fontFamily: 'var(--font-heading)', fontSize: '0.92rem', fontWeight: 700, textTransform: 'uppercase' }}>
                    {sameDayClosed ? 'Next-Day Delivery' : 'Same-Day Delivery'}
                  </div>
                  <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>
                    {sameDayClosed ? 'Order tonight, eat tomorrow' : 'Order by 3 PM, eat today'}
                  </div>
                </div>
              </div>

              <div
                className="paper-card"
                style={{
                  padding: '18px',
                  display: 'flex',
                  alignItems: 'center',
                  gap: 12,
                }}
              >
                <span style={{ fontSize: '1.8rem' }}>🥂</span>
                <div>
                  <div style={{ fontFamily: 'var(--font-heading)', fontSize: '0.92rem', fontWeight: 700, textTransform: 'uppercase' }}>
                    Parties & Events
                  </div>
                  <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>
                    Celebration dining in Edmonton
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
