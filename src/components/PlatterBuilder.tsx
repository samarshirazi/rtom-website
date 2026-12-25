import { SINGLE_MAIN_DELIVERY_FEE } from '../lib/deliveryFee';
import { dishFreebies, dishPackage, shortPrice } from '../lib/dishPackage';
import {
  PLATTER_ID,
  PLATTER_MAX_QTY,
  PLATTER_MEATS,
  PLATTER_SIDES,
  platterNote,
  platterPrice,
  standardPlatter,
} from '../lib/platter';
import type { PlatterChoice, PlatterItem } from '../lib/platter';

type PlatterBuilderProps = {
  /** Live menu price of the full set. */
  fullSetPrice: number;
  choice: PlatterChoice;
  onChange: (choice: PlatterChoice) => void;
};

/** The BBQ Platter's box as a list of steppers, with the price of what was picked at the end. */
export function PlatterBuilder({ fullSetPrice, choice, onChange }: PlatterBuilderProps) {
  const price = platterPrice(choice, fullSetPrice);
  const note = platterNote(price, fullSetPrice);
  const freebies = [
    // The free extras belong to the full set; a platter priced per item goes without them.
    ...(price.isFullSet ? dishFreebies(PLATTER_ID) : []).map(({ count, name, amount }) => ({
      label: `${count} ${name}`,
      amount,
    })),
    { label: 'Delivery to your door', amount: SINGLE_MAIN_DELIVERY_FEE },
  ];

  const row = (item: PlatterItem) => {
    const qty = choice[item.id] || 0;
    const set = (next: number) => onChange({ ...choice, [item.id]: next });
    return (
      <li key={item.id} className={`platter-item${qty > 0 ? '' : ' off'}`}>
        <div>
          {item.name}
          <small>{shortPrice(item.price)} each</small>
        </div>
        <span className="platter-stepper">
          <button type="button" aria-label={`Remove one: ${item.name}`} disabled={qty <= 0} onClick={() => set(qty - 1)}>
            −
          </button>
          <output aria-label={`${item.name} quantity`}>{qty}</output>
          <button
            type="button"
            aria-label={`Add one: ${item.name}`}
            disabled={qty >= PLATTER_MAX_QTY}
            onClick={() => set(qty + 1)}
          >
            +
          </button>
        </span>
      </li>
    );
  };

  return (
    <section className="dish-box">
      <h4>Build your platter</h4>
      <p className="platter-intro">This is the full set, with a discount for having it all. Add or remove anything and the price updates.</p>
      <ul>{PLATTER_MEATS.map(row)}</ul>

      <h4 className="platter-heading">Add more sides</h4>
      <ul>{PLATTER_SIDES.map(row)}</ul>

      <h4 className="platter-heading">Also in the box</h4>
      <ul>
        {freebies.map((freebie) => (
          <li key={freebie.label} className="free">
            <span aria-hidden="true">✓</span>
            <div>{freebie.label}</div>
            <b>
              <s>{shortPrice(freebie.amount)}</s> FREE
            </b>
          </li>
        ))}
        {dishPackage(PLATTER_ID)?.box.map((label) => (
          <li key={label}>
            <span aria-hidden="true">✓</span>
            <div>{label}</div>
          </li>
        ))}
      </ul>

      {note && (
        <div className="platter-note" role="status">
          {note}
          <button type="button" onClick={() => onChange(standardPlatter())}>
            Back to the full set
          </button>
        </div>
      )}
      {/* As on every dish page, the price comes after everything in the box. */}
      {price.canOrder && (
        <dl className="dish-box-value">
          {price.isFullSet && price.itemTotal > price.total && (
            <>
              <div>
                <dt>Items one by one</dt>
                <dd>{shortPrice(price.itemTotal)}</dd>
              </div>
              <div className="saving">
                <dt>Full set discount</dt>
                <dd>−{shortPrice(price.itemTotal - price.total)}</dd>
              </div>
            </>
          )}
          <div className="pay" aria-live="polite">
            <dt>You pay</dt>
            <dd>{shortPrice(price.total)}</dd>
          </div>
        </dl>
      )}
    </section>
  );
}
