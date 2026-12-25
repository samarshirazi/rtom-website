import { SHANK_PHOTO } from '../lib/dishMap';
import { optimizedImage } from '../lib/img';
import { useEffect, useState } from 'react';
import { BUSINESS_PHONE_DISPLAY, BUSINESS_TEL, BUSINESS_WHATSAPP, getAppDishUrl } from '../lib/constants';
import { fetchLiveDishes } from '../lib/supabaseDishes';
import type { Dish } from '../types';
import { DeliveryNote } from './DeliveryNote';
import { DishBox } from './DishBox';
import { deliveryFeeFor } from '../lib/deliveryFee';
import { dishPackage, freebieText } from '../lib/dishPackage';
import { trackInitiateCheckout } from '../lib/metaPixel';

// The one dish RTOM sells right now. The app (app.rtombbq.ca) is the only
// place to order and pay; every button here deep-links into it with the dish
// already in the cart.
const DISH_ID = '8626cb5f-58d5-4317-ab52-4b1726b10fd0';
const DISH_NAME = 'Braised Lamb Shank over Biryani';
const DISH_PRICE = 34;
const ORDER_URL = getAppDishUrl(DISH_ID);

function OrderButton({ label = 'Order now' }: { label?: string }) {
  return (
    <a
      href={ORDER_URL}
      onClick={() =>
        trackInitiateCheckout([{ dishId: DISH_ID, name: DISH_NAME, unitPrice: DISH_PRICE, quantity: 1 }], DISH_PRICE)
      }
      style={{
        display: 'inline-block',
        background: 'var(--color-rust)',
        color: '#fff',
        fontFamily: 'var(--font-heading)',
        fontSize: '1.15rem',
        letterSpacing: '0.04em',
        textTransform: 'uppercase',
        padding: '16px 34px',
        borderRadius: 10,
        textDecoration: 'none',
        boxShadow: 'var(--shadow-rust)',
      }}
    >
      {label}
    </a>
  );
}


function MoreDishes() {
  const [dishes, setDishes] = useState<Dish[]>([]);
  useEffect(() => {
    fetchLiveDishes().then((list) => {
      // Only live dishes (UUID ids), never the shank shown above.
      setDishes((list || []).filter((d) => /^[0-9a-f-]{36}$/i.test(d.id) && d.id !== DISH_ID));
    });
  }, []);
  if (dishes.length === 0) return null;
  const mains = dishes.filter((d) => d.category !== 'sides');
  const sides = dishes.filter((d) => d.category === 'sides');
  const card = (d: Dish) => (
    <a
      key={d.id}
      href={`/?dish=${encodeURIComponent(d.id)}`}
      style={{
        display: 'flex',
        gap: 12,
        alignItems: 'center',
        background: 'var(--bg-card)',
        border: '1px solid var(--border-card)',
        borderRadius: 12,
        padding: 10,
        textDecoration: 'none',
        color: 'inherit',
      }}
    >
      <img src={optimizedImage(d.image, 256)} alt={d.name} loading="lazy" style={{ width: 84, height: 84, objectFit: 'cover', borderRadius: 10, flexShrink: 0 }} />
      <div style={{ flex: 1, minWidth: 0, fontFamily: 'var(--font-sans)' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', gap: 8 }}>
          <strong style={{ color: 'var(--text-dark)' }}>{d.name}</strong>
        </div>
        <div style={{ fontSize: '0.86rem', color: 'var(--text-muted)', marginTop: 3, lineHeight: 1.4, display: '-webkit-box', WebkitLineClamp: 2, WebkitBoxOrient: 'vertical', overflow: 'hidden' }}>
          {dishPackage(d.id)?.hook || d.description}
        </div>
        {freebieText(d.id) && (
          <div style={{ fontSize: '0.86rem', fontWeight: 700, color: '#065F46', marginTop: 3 }}>{freebieText(d.id)}</div>
        )}
        <div style={{ fontSize: '0.8rem', color: 'var(--text-dim)', marginTop: 4 }}>
          {d.portionSize}{d.leadTimeDays && d.leadTimeDays > 0 ? ' · order a day ahead' : ''} · <span style={{ color: 'var(--color-rust)', fontWeight: 700 }}>See what's in it &amp; price →</span>
        </div>
      </div>
    </a>
  );
  return (
    <section id="menu" style={{ margin: '30px 0 10px' }}>
      <h2 style={{ fontFamily: 'var(--font-heading)', textAlign: 'center', color: 'var(--text-dark)', margin: '0 0 14px' }}>
        More on the menu
      </h2>
      <div style={{ display: 'grid', gap: 10 }}>{mains.map(card)}</div>
      {sides.length > 0 && (
        <>
          <h3 style={{ fontFamily: 'var(--font-heading)', color: 'var(--text-dark)', margin: '20px 0 10px' }}>Sides</h3>
          <div style={{ display: 'grid', gap: 10 }}>{sides.map(card)}</div>
        </>
      )}
    </section>
  );
}

const STEPS = [
  { icon: '1', title: 'Tap Order now', text: 'The shank is already in your cart.' },
  { icon: '2', title: 'Phone and address', text: 'No password needed.' },
  { icon: '3', title: 'Pay by card', text: 'Your card is saved, so next time is one tap.' },
];

const FACTS = [
  { icon: '🚚', text: 'Order by 3 PM for same-day delivery across Edmonton, or pick any later date' },
  { icon: '✅', text: '100% halal' },
  { icon: '💳', text: 'Secure card payment in the app' },
];

export function OneDishPage() {
  return (
    <div style={{ flex: 1, display: 'flex', flexDirection: 'column', background: 'var(--bg-cream)' }}>
      <header
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          padding: '14px 18px',
          background: 'var(--text-dark)',
        }}
      >
        <a href="/" style={{ display: 'flex', alignItems: 'center', gap: 10, textDecoration: 'none' }}>
          <img
            src="/rtom-icon-512.png"
            alt="RTOM BBQ"
            style={{
              width: 44,
              height: 44,
              borderRadius: '50%',
              objectFit: 'cover',
              border: '2px solid var(--color-rust)',
            }}
          />
        </a>
        <a
          href={ORDER_URL}
          style={{
            color: '#fff',
            background: 'var(--color-rust)',
            padding: '8px 16px',
            borderRadius: 8,
            fontFamily: 'var(--font-heading)',
            textDecoration: 'none',
            letterSpacing: '0.04em',
          }}
        >
          ORDER
        </a>
      </header>

      <main style={{ flex: 1, maxWidth: 720, width: '100%', margin: '0 auto', padding: '20px 16px 40px' }}>
        <img
          src={optimizedImage(SHANK_PHOTO, 1080)}
          alt={DISH_NAME}
          style={{ width: '100%', aspectRatio: '4 / 3', maxHeight: '46vh', objectFit: 'cover', borderRadius: 16, boxShadow: 'var(--shadow-lg)' }}
        />

        <section style={{ textAlign: 'center', padding: '22px 4px 8px' }}>
          <h1
            style={{
              fontFamily: 'var(--font-woodcut)',
              fontSize: 'clamp(2.2rem, 7vw, 3.2rem)',
              lineHeight: 1.02,
              margin: '0 0 10px',
              color: 'var(--text-dark)',
              letterSpacing: '0.02em',
            }}
          >
            Braised Lamb Shank <span style={{ color: 'var(--color-rust)' }}>over Biryani</span>
          </h1>
          <p style={{ fontSize: '1.08rem', color: 'var(--text-charcoal)', margin: '0 auto 20px', maxWidth: 520, lineHeight: 1.55 }}>
            A whole bone-in lamb shank, slow-braised until fall-off-the-bone tender, served over fragrant spiced
            biryani rice. Comes with jus, salad, 2 free baked drumsticks and a free butter baked potato. Delivered fresh to your door in Edmonton.
          </p>
          <OrderButton />
        </section>

        <DishBox dishId={DISH_ID} price={DISH_PRICE} priceOf={(id) => (id === DISH_ID ? DISH_PRICE : null)} />
        <p style={{ fontSize: '0.88rem', color: 'var(--text-muted)', textAlign: 'center', marginTop: 12 }}>
          ${DISH_PRICE} per plate + 5% GST. No extra card fee.
        </p>
        <div style={{ marginTop: 14 }}>
          <DeliveryNote fee={deliveryFeeFor([{ dishId: DISH_ID, quantity: 1 }])} />
        </div>

        <ul style={{ listStyle: 'none', padding: 0, margin: '22px 0', display: 'grid', gap: 10 }}>
          {FACTS.map((f) => (
            <li
              key={f.text}
              style={{
                display: 'flex',
                gap: 12,
                alignItems: 'center',
                background: 'var(--bg-card)',
                border: '1px solid var(--border-card)',
                borderRadius: 10,
                padding: '12px 14px',
                fontFamily: 'var(--font-sans)',
                color: 'var(--text-charcoal)',
              }}
            >
              <span style={{ fontSize: '1.3rem' }}>{f.icon}</span>
              <span>{f.text}</span>
            </li>
          ))}
        </ul>

        <MoreDishes />

        <section style={{ margin: '28px 0' }}>
          <h2 style={{ fontFamily: 'var(--font-heading)', textAlign: 'center', color: 'var(--text-dark)', margin: '0 0 14px' }}>
            Order in under a minute
          </h2>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', gap: 10 }}>
            {STEPS.map((s) => (
              <div
                key={s.title}
                style={{
                  background: 'var(--bg-paper)',
                  border: '1px solid var(--border-subtle)',
                  borderRadius: 10,
                  padding: '14px',
                  fontFamily: 'var(--font-sans)',
                }}
              >
                <div
                  style={{
                    width: 28,
                    height: 28,
                    borderRadius: '50%',
                    background: 'var(--color-rust)',
                    color: '#fff',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    fontWeight: 700,
                    marginBottom: 8,
                  }}
                >
                  {s.icon}
                </div>
                <strong style={{ color: 'var(--text-dark)' }}>{s.title}</strong>
                <div style={{ color: 'var(--text-muted)', fontSize: '0.92rem', marginTop: 2 }}>{s.text}</div>
              </div>
            ))}
          </div>
        </section>

        <div style={{ textAlign: 'center', marginTop: 24 }}>
          <OrderButton label="Order your shank" />
        </div>
      </main>

      <footer
        style={{
          background: 'var(--text-dark)',
          color: 'var(--text-light)',
          textAlign: 'center',
          padding: '22px 16px 90px',
          fontFamily: 'var(--font-sans)',
          fontSize: '0.92rem',
          lineHeight: 1.7,
        }}
      >
        <div>Questions? <a href={BUSINESS_WHATSAPP} style={{ color: '#fff' }}>WhatsApp us</a> or call{' '}
          <a href={BUSINESS_TEL} style={{ color: '#fff' }}>{BUSINESS_PHONE_DISPLAY}</a>
        </div>
        <div style={{ opacity: 0.7 }}>RTOM BBQ · Edmonton, Alberta</div>
      </footer>

      {/* Sticky order bar on phones */}
      <div
        style={{
          position: 'fixed',
          left: 0,
          right: 0,
          bottom: 0,
          padding: '10px 14px calc(10px + env(safe-area-inset-bottom))',
          background: 'rgba(26, 25, 24, 0.96)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: 12,
          zIndex: 50,
        }}
      >
        <span style={{ color: '#fff', fontFamily: 'var(--font-sans)', fontSize: '0.95rem' }}>
          Lamb shank over biryani
        </span>
        <a
          href={ORDER_URL}
          onClick={() =>
            trackInitiateCheckout([{ dishId: DISH_ID, name: DISH_NAME, unitPrice: DISH_PRICE, quantity: 1 }], DISH_PRICE)
          }
          style={{
            background: 'var(--color-rust)',
            color: '#fff',
            padding: '10px 18px',
            borderRadius: 8,
            fontFamily: 'var(--font-heading)',
            textDecoration: 'none',
            letterSpacing: '0.04em',
            whiteSpace: 'nowrap',
          }}
        >
          ORDER NOW
        </a>
      </div>
    </div>
  );
}
