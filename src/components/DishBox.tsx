import { DRUMSTICK_VALUE, dishPackage, dishValue, freebieText, shortPrice } from '../lib/dishPackage';

type DishBoxProps = {
  dishId: string;
  price: number;
  /** Live menu price of a dish, for the value breakdown. */
  priceOf: (dishId: string) => number | null | undefined;
};

/** "What's in the box": every item that comes with the dish, and what it is all worth. */
export function DishBox({ dishId, price, priceOf }: DishBoxProps) {
  const pkg = dishPackage(dishId);
  if (!pkg) return null;
  const freebie = freebieText(dishId);
  const value = dishValue(dishId, price, priceOf);
  return (
    <section className="dish-box">
      <h4>What's in the box</h4>
      <ul>
        {pkg.box.map((line) => (
          <li key={line}>
            <span aria-hidden="true">✓</span>
            {line}
          </li>
        ))}
      </ul>
      {freebie && (
        <div className="dish-box-free">
          🍗 {freebie} <span>({shortPrice((pkg.freeDrumsticks || 0) * DRUMSTICK_VALUE)} value)</span>
        </div>
      )}
      {value && (
        <dl className="dish-box-value">
          {value.lines.map((line) => (
            <div key={line.label} className={line.free ? 'free' : undefined}>
              <dt>{line.label}</dt>
              <dd>
                {line.free ? (
                  <>
                    <s>{shortPrice(line.amount)}</s> <b>FREE</b>
                  </>
                ) : (
                  shortPrice(line.amount)
                )}
              </dd>
            </div>
          ))}
          <div className="total">
            <dt>Total value</dt>
            <dd>{shortPrice(value.total)}</dd>
          </div>
          <div className="pay">
            <dt>You pay</dt>
            <dd>{shortPrice(price)}</dd>
          </div>
        </dl>
      )}
    </section>
  );
}
