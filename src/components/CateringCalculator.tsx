import React, { useState } from 'react';
import { BUSINESS_PHONE_DISPLAY, BUSINESS_TEL } from '../lib/constants';

type CateringCalculatorProps = {
  /** Resolves true when the inquiry was saved. */
  onSubmitInquiry: (summary: string, customer: { name: string; phone: string }) => Promise<boolean>;
};

type CateringItem = { name: string; price: number; feeds?: number; note?: string };

// Catering prices are per item, not per person. `feeds` is how many guests one item covers.
const MEATS: CateringItem[] = [
  { name: 'Braised Lamb Shank', price: 22, feeds: 1, note: '1 per guest' },
  { name: 'Whole Leg Chicken', price: 13, feeds: 1, note: '1 per guest' },
  { name: 'Beef Short Ribs', price: 35, feeds: 1, note: '1 per guest' },
  { name: 'Whole Leg of Lamb', price: 139, feeds: 5, note: '1 for every 5 guests' },
];

const SIDES: CateringItem[] = [
  { name: 'Fragrant Saffron Basmati Rice', price: 3.5 },
  { name: 'Rosemary Pan Jus', price: 1.5 },
  { name: 'Sumac Pickled Onions & Chilis', price: 1.5 },
];

const SERVICE_ADDON_PER_GUEST = { buffet: 0, individual: 2, 'live-pit': 5 };

const MAX_QTY = 999;

const money = (n: number) =>
  `$${n.toLocaleString('en-CA', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;

/** "780 555 0123" -> "+17805550123", or null when it is not a Canadian or US number. */
const normalizePhone = (value: string) => {
  const digits = value.replace(/\D/g, '').replace(/^1(?=\d{10}$)/, '');
  return /^[2-9]\d{9}$/.test(digits) ? `+1${digits}` : null;
};

const inputStyle: React.CSSProperties = {
  width: '100%',
  padding: '13px 14px',
  borderRadius: 'var(--radius-sm)',
  border: '1px solid var(--border-subtle)',
  background: 'var(--bg-paper)',
  color: 'var(--text-dark)',
  fontFamily: 'var(--font-body)',
  fontSize: '1rem',
};

/** 'recommended' follows the guest count; a number is what the customer set. */
type CateringChoices = Record<string, number | 'recommended'>;

/** Picked before the customer changes anything. */
const STARTING_CHOICES: CateringChoices = {
  'Braised Lamb Shank': 'recommended',
  'Whole Leg Chicken': 'recommended',
  'Fragrant Saffron Basmati Rice': 'recommended',
};

/** Samar, Dec 25 2026: one shank, short rib or chicken leg per guest, one leg of lamb per 5. */
const recommendedQty = (item: CateringItem, guests: number) => Math.ceil(guests / (item.feeds ?? 1));

type QtyRowProps = {
  item: CateringItem;
  qty: number;
  /** Set for meats only: the suggested amount for this many guests. */
  recommended?: number;
  accent: string;
  onChange: (qty: number | 'recommended') => void;
};

const QtyRow: React.FC<QtyRowProps> = ({ item, qty, recommended, accent, onChange }) => {
  const set = (n: number) => onChange(Math.max(0, Math.min(MAX_QTY, Math.floor(n) || 0)));
  const active = qty > 0;
  const stepStyle: React.CSSProperties = {
    width: 36,
    height: 36,
    borderRadius: 'var(--radius-sm)',
    border: 'none',
    background: active ? 'rgba(255,255,255,0.22)' : '#FFFFFF',
    color: 'inherit',
    fontSize: '1.2rem',
    fontWeight: 700,
    cursor: 'pointer',
  };
  return (
    <div
      style={{
        padding: '10px 12px 10px 14px',
        borderRadius: 'var(--radius-sm)',
        background: active ? accent : 'var(--bg-paper)',
        border: `1px solid ${active ? accent : 'var(--border-subtle)'}`,
        color: active ? '#FFFFFF' : 'var(--text-dark)',
        fontFamily: 'var(--font-heading)',
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center',
        gap: 10,
        transition: 'var(--transition)',
      }}
    >
      <div style={{ minWidth: 0 }}>
        <div style={{ fontSize: '0.92rem', fontWeight: active ? 700 : 500 }}>{item.name}</div>
        <div style={{ fontSize: '0.82rem', opacity: 0.9 }}>
          {money(item.price)} each{item.note ? ` • ${item.note}` : ''}
        </div>
        {recommended !== undefined && (qty === recommended ? (
          <div style={{ marginTop: 6, fontSize: '0.82rem', fontWeight: 700 }}>✓ Recommended</div>
        ) : (
          <button
            type="button"
            aria-label={`Use the recommended ${recommended} ${item.name}`}
            onClick={() => onChange('recommended')}
            style={{
              marginTop: 6,
              padding: '7px 12px',
              borderRadius: 'var(--radius-sm)',
              border: `1.5px solid ${active ? '#FFFFFF' : 'var(--color-rust)'}`,
              background: 'transparent',
              color: active ? '#FFFFFF' : 'var(--color-rust)',
              fontFamily: 'inherit',
              fontSize: '0.82rem',
              fontWeight: 700,
              cursor: 'pointer',
              whiteSpace: 'nowrap',
            }}
          >
            Recommended: {recommended}
          </button>
        ))}
      </div>
      <div style={{ display: 'flex', alignItems: 'center', gap: 4, flexShrink: 0 }}>
        <button type="button" aria-label={`Remove one ${item.name}`} style={stepStyle} onClick={() => set(qty - 1)}>
          −
        </button>
        <input
          type="text"
          inputMode="numeric"
          aria-label={`${item.name} quantity`}
          value={qty}
          onFocus={(e) => e.target.select()}
          onChange={(e) => set(Number(e.target.value.replace(/\D/g, '')))}
          style={{
            width: 44,
            height: 36,
            border: 'none',
            background: 'transparent',
            color: 'inherit',
            textAlign: 'center',
            fontFamily: 'inherit',
            fontSize: '1rem',
            fontWeight: 700,
          }}
        />
        <button type="button" aria-label={`Add one ${item.name}`} style={stepStyle} onClick={() => set(qty + 1)}>
          +
        </button>
      </div>
    </div>
  );
};

export const CateringCalculator: React.FC<CateringCalculatorProps> = ({ onSubmitInquiry }) => {
  const [guestCount, setGuestCount] = useState(30);
  const [chosenQty, setChosenQty] = useState<CateringChoices>({});
  const [serviceStyle, setServiceStyle] = useState<'buffet' | 'individual' | 'live-pit'>('buffet');

  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [error, setError] = useState('');
  const [status, setStatus] = useState<'idle' | 'sending' | 'saved' | 'failed'>('idle');

  const qtyOf = (item: CateringItem) => {
    const choice = chosenQty[item.name] ?? STARTING_CHOICES[item.name] ?? 0;
    return choice === 'recommended' ? recommendedQty(item, guestCount) : choice;
  };
  const setQty = (item: CateringItem, qty: number | 'recommended') => setChosenQty((prev) => ({ ...prev, [item.name]: qty }));

  const lines = [...MEATS, ...SIDES]
    .map((item) => ({ item, qty: qtyOf(item) }))
    .filter((line) => line.qty > 0);
  const serviceTotal = SERVICE_ADDON_PER_GUEST[serviceStyle] * guestCount;
  const totalPrice = lines.reduce((sum, { item, qty }) => sum + item.price * qty, serviceTotal);
  const guestsFed = MEATS.reduce((sum, item) => sum + qtyOf(item) * (item.feeds ?? 0), 0);

  const handleInquirySubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const cleanName = name.trim();
    const cleanPhone = normalizePhone(phone);
    if (!cleanName || !cleanPhone) {
      setError(!cleanName ? 'Please enter your name.' : 'Please enter a 10-digit phone number.');
      return;
    }
    setError('');
    const items = lines.map(({ item, qty }) => `• ${qty} × ${item.name} at ${money(item.price)} each`).join('\n') || 'None yet';
    const summary = `Hi RTOM BBQ team! I'd like a catering quote for:\n\n🙂 Name: ${cleanName}\n📞 Phone: ${phone.trim()}\n👥 Guests: ${guestCount}\n🥩 Items:\n${items}\n🔥 Service Style: ${serviceStyle.toUpperCase()}\n💰 Estimated Price: ${money(totalPrice)}`;
    setStatus('sending');
    const saved = await onSubmitInquiry(summary, { name: cleanName, phone: cleanPhone });
    setStatus(saved ? 'saved' : 'failed');
  };

  return (
    <section
      id="catering"
      style={{
        padding: '90px 0',
        background: 'var(--bg-paper)',
        borderBottom: '1px solid var(--border-subtle)',
      }}
    >
      <div className="container">
        {/* Section Header */}
        <div style={{ textAlign: 'center', maxWidth: '680px', margin: '0 auto 48px' }}>
          <div
            style={{
              display: 'inline-block',
              background: 'var(--color-rust)',
              color: '#FFFFFF',
              padding: '6px 14px',
              borderRadius: 'var(--radius-sm)',
              fontFamily: 'var(--font-heading)',
              fontSize: '0.8rem',
              fontWeight: 700,
              letterSpacing: '0.1em',
              textTransform: 'uppercase',
              marginBottom: 14,
            }}
          >
            🍖 PRIVATE EVENTS & CATERING
          </div>
          <h2
            style={{
              fontSize: 'clamp(2.4rem, 4.5vw, 3.6rem)',
              fontFamily: 'var(--font-woodcut)',
              color: 'var(--text-dark)',
              marginBottom: 8,
              letterSpacing: '0.04em',
            }}
          >
            HALAL BBQ <span style={{ color: 'var(--color-rust)' }}>CATERING ESTIMATOR</span>
          </h2>
          <p className="script-accent" style={{ fontSize: '1.35rem', color: 'var(--text-muted)' }}>
            Hot tray delivery for 10 to 300+ guests
          </p>
        </div>

        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))',
            gap: 36,
            alignItems: 'start',
          }}
        >
          {/* Controls Box */}
          <div className="paper-card" style={{ padding: '36px', background: '#FFFFFF' }}>
            {/* Guest Count Slider */}
            <div style={{ marginBottom: 32 }}>
              <div
                style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  marginBottom: 12,
                }}
              >
                <label
                  style={{
                    fontFamily: 'var(--font-heading)',
                    fontSize: '1.05rem',
                    fontWeight: 700,
                    textTransform: 'uppercase',
                    letterSpacing: '0.04em',
                  }}
                >
                  Number of Guests
                </label>
                <span
                  style={{
                    background: 'var(--color-rust)',
                    color: '#FFFFFF',
                    padding: '6px 14px',
                    borderRadius: 'var(--radius-sm)',
                    fontFamily: 'var(--font-heading)',
                    fontSize: '0.95rem',
                    fontWeight: 700,
                  }}
                >
                  👥 {guestCount} Guests
                </span>
              </div>
              <input
                type="range"
                min="10"
                max="300"
                step="5"
                value={guestCount}
                onChange={(e) => setGuestCount(Number(e.target.value))}
                style={{ width: '100%', accentColor: 'var(--color-rust)', cursor: 'pointer' }}
              />
              <div
                style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  fontSize: '0.75rem',
                  color: 'var(--text-dim)',
                  marginTop: 6,
                  fontFamily: 'var(--font-sans)',
                }}
              >
                <span>10 Guests</span>
                <span>150 Guests</span>
                <span>300+ Guests</span>
              </div>
            </div>

            {/* Meat Selections */}
            <div style={{ marginBottom: 28 }}>
              <label
                style={{
                  fontFamily: 'var(--font-heading)',
                  fontSize: '1rem',
                  fontWeight: 700,
                  textTransform: 'uppercase',
                  letterSpacing: '0.04em',
                  display: 'block',
                  marginBottom: 12,
                }}
              >
                Select BBQ Meats (price per item)
              </label>
              <div style={{ display: 'grid', gap: 8 }}>
                {MEATS.map((item) => (
                  <QtyRow
                    key={item.name}
                    item={item}
                    qty={qtyOf(item)}
                    recommended={recommendedQty(item, guestCount)}
                    accent="var(--color-rust)"
                    onChange={(qty) => setQty(item, qty)}
                  />
                ))}
              </div>
            </div>

            {/* Sides Selections */}
            <div style={{ marginBottom: 28 }}>
              <label
                style={{
                  fontFamily: 'var(--font-heading)',
                  fontSize: '1rem',
                  fontWeight: 700,
                  textTransform: 'uppercase',
                  letterSpacing: '0.04em',
                  display: 'block',
                  marginBottom: 12,
                }}
              >
                Select Sides (price per portion)
              </label>
              <div style={{ display: 'grid', gap: 8 }}>
                {SIDES.map((item) => (
                  <QtyRow
                    key={item.name}
                    item={item}
                    qty={qtyOf(item)}
                    accent="var(--text-dark)"
                    onChange={(qty) => setQty(item, qty)}
                  />
                ))}
              </div>
            </div>

            {/* Service Style */}
            <div>
              <label
                style={{
                  fontFamily: 'var(--font-heading)',
                  fontSize: '1rem',
                  fontWeight: 700,
                  textTransform: 'uppercase',
                  letterSpacing: '0.04em',
                  display: 'block',
                  marginBottom: 12,
                }}
              >
                Service & Setup Style
              </label>
              <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
                <button
                  type="button"
                  onClick={() => setServiceStyle('buffet')}
                  className="btn btn-sm"
                  style={{
                    flex: 1,
                    background: serviceStyle === 'buffet' ? 'var(--color-rust)' : 'var(--bg-paper)',
                    color: serviceStyle === 'buffet' ? '#FFFFFF' : 'var(--text-dark)',
                    border: '1px solid var(--border-subtle)',
                  }}
                >
                  Warm Buffet Trays
                </button>
                <button
                  type="button"
                  onClick={() => setServiceStyle('individual')}
                  className="btn btn-sm"
                  style={{
                    flex: 1,
                    background: serviceStyle === 'individual' ? 'var(--color-rust)' : 'var(--bg-paper)',
                    color: serviceStyle === 'individual' ? '#FFFFFF' : 'var(--text-dark)',
                    border: '1px solid var(--border-subtle)',
                  }}
                >
                  Individual Meal Boxes (+ $2/p)
                </button>
                <button
                  type="button"
                  onClick={() => setServiceStyle('live-pit')}
                  className="btn btn-sm"
                  style={{
                    flex: 1,
                    background: serviceStyle === 'live-pit' ? 'var(--color-rust)' : 'var(--bg-paper)',
                    color: serviceStyle === 'live-pit' ? '#FFFFFF' : 'var(--text-dark)',
                    border: '1px solid var(--border-subtle)',
                  }}
                >
                  Serving Staff (+ $5/p)
                </button>
              </div>
            </div>
          </div>

          {/* Estimate Display Box */}
          <div
            className="paper-card"
            style={{
              padding: '36px',
              background: '#FFFFFF',
              border: '2px solid var(--color-rust)',
              position: 'sticky',
              top: '100px',
              boxShadow: 'var(--shadow-md)',
            }}
          >
            <div style={{ borderBottom: '1px solid var(--border-subtle)', paddingBottom: 20, marginBottom: 20 }}>
              <div
                style={{
                  fontFamily: 'var(--font-heading)',
                  fontSize: '0.88rem',
                  fontWeight: 700,
                  color: 'var(--text-muted)',
                  textTransform: 'uppercase',
                  letterSpacing: '0.06em',
                }}
              >
                Estimated Catering Total
              </div>
              <div
                style={{
                  fontSize: '3.6rem',
                  fontFamily: 'var(--font-woodcut)',
                  color: 'var(--color-rust)',
                  lineHeight: 1,
                  margin: '8px 0',
                }}
              >
                {money(totalPrice)}
              </div>
              <div style={{ fontSize: '0.95rem', color: 'var(--text-charcoal)', fontFamily: 'var(--font-body)' }}>
                {guestsFed >= guestCount ? (
                  <>Enough meat for all <strong>{guestCount}</strong> guests</>
                ) : (
                  <>Your meats serve about <strong>{guestsFed}</strong> of {guestCount} guests</>
                )}
              </div>
            </div>

            <div
              style={{
                display: 'flex',
                flexDirection: 'column',
                gap: 12,
                marginBottom: 30,
                fontSize: '0.9rem',
                fontFamily: 'var(--font-body)',
              }}
            >
              {lines.map(({ item, qty }) => (
                <div
                  key={item.name}
                  style={{ display: 'flex', justifyContent: 'space-between', gap: 12, color: 'var(--text-dark)' }}
                >
                  <span>
                    {qty} × {item.name}
                  </span>
                  <span style={{ fontWeight: 600 }}>{money(item.price * qty)}</span>
                </div>
              ))}
              <div style={{ display: 'flex', justifyContent: 'space-between', color: 'var(--text-muted)' }}>
                <span>Setup Style:</span>
                <span style={{ color: 'var(--color-rust)', fontWeight: 700, textTransform: 'capitalize' }}>
                  {serviceStyle === 'live-pit' ? 'Serving staff' : serviceStyle}
                  {serviceTotal > 0 && ` +${money(serviceTotal)}`}
                </span>
              </div>
            </div>

            <form onSubmit={handleInquirySubmit} noValidate style={{ display: 'grid', gap: 10 }}>
              <input
                type="text"
                aria-label="Your name"
                placeholder="Your name"
                autoComplete="name"
                maxLength={100}
                value={name}
                onChange={(e) => setName(e.target.value)}
                style={inputStyle}
              />
              <input
                type="tel"
                aria-label="Phone number"
                placeholder="Phone number"
                autoComplete="tel"
                maxLength={20}
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                style={inputStyle}
              />
              {error && (
                <div role="alert" style={{ color: '#B3261E', fontWeight: 700, fontSize: '0.9rem' }}>
                  {error}
                </div>
              )}
              <button
                type="submit"
                disabled={status === 'sending'}
                className="btn btn-rust"
                style={{ width: '100%', padding: '16px', fontSize: '1.05rem', justifyContent: 'center' }}
              >
                <span>{status === 'sending' ? 'Sending…' : '📩 Submit Catering Inquiry'}</span>
              </button>
              {(status === 'saved' || status === 'failed') && (
                <div
                  role="status"
                  style={{
                    padding: '12px 14px',
                    borderRadius: 'var(--radius-sm)',
                    background: status === 'saved' ? '#E3F3E8' : '#FDECEA',
                    color: status === 'saved' ? '#14532D' : '#8C1D18',
                    fontWeight: 700,
                    fontSize: '0.95rem',
                  }}
                >
                  {status === 'saved'
                    ? `Thank you, ${name.trim()}! We have your request and will contact you to confirm.`
                    : 'We could not save your request. Please send it on WhatsApp or call us.'}
                </div>
              )}
            </form>
            <p
              style={{
                fontSize: '0.8rem',
                color: 'var(--text-muted)',
                textAlign: 'center',
                marginTop: 14,
                marginBottom: 10,
                fontFamily: 'var(--font-body)',
              }}
            >
              No immediate charge — our team will contact you to confirm timing & menu.
            </p>
            <div style={{ textAlign: 'center', marginTop: 10 }}>
              <a
                href={BUSINESS_TEL}
                style={{
                  fontSize: '0.85rem',
                  color: 'var(--color-rust)',
                  fontWeight: 700,
                  textDecoration: 'none',
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: 6,
                }}
              >
                <span>📞 Prefer to talk now? Call us directly:</span>
                <span style={{ textDecoration: 'underline' }}>{BUSINESS_PHONE_DISPLAY}</span>
              </a>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
