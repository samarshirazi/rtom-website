import { SINGLE_MAIN_DELIVERY_FEE } from '../lib/deliveryFee';
import { dishFreebies, dishPackage, shortPrice } from '../lib/dishPackage';
import {
  PLATTER_ID,
  PLATTER_MAX_QTY,
  platterPrice,
} from '../lib/platter';
import type { PlatterChoice, PlatterItem, PlatterMenu } from '../lib/platter';

type PlatterBuilderProps = {
  /** Live menu price of the full set. */
  fullSetPrice: number;
  menu: PlatterMenu;
  choice: PlatterChoice;
  onChange: (choice: PlatterChoice) => void;
};

/** The Taste of RTOM box as a list of steppers, with the price of what was picked at the end. */
export function PlatterBuilder({ fullSetPrice, menu, choice, onChange }: PlatterBuilderProps) {
  const price = platterPrice(choice, fullSetPrice, menu);
  const freebies = [
    ...dishFreebies(PLATTER_ID).map(({ count, name, amount }) => ({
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
          <small>{item.inBox > 0 ? `${item.inBox} included, extra ${shortPrice(item.price)}` : `${shortPrice(item.price)} each`}</small>
        </div>
        <span className="platter-stepper">
          <button type="button" aria-label={`Remove one: ${item.name}`} disabled={qty <= item.inBox} onClick={() => set(qty - 1)}>
            −
          </button>
          <output aria-label={`${item.name} quantity`}>{qty}</output>
          <button
            type="button"
            aria-label={`Add one: ${item.name}`}
            disabled={!item.canAdd || qty >= PLATTER_MAX_QTY}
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
      <p className="platter-intro">Every platter comes with the full set. Add as much as you like on top.</p>
      <ul>{menu.meats.map(row)}</ul>

      <h4 className="platter-heading">Add more sides</h4>
      <ul>{menu.sides.map(row)}</ul>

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

      {/* As on every dish page, the price comes after everything in the box. */}
      <dl className="dish-box-value">
        {price.itemTotal > price.total && (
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
    </section>
  );
}
