import { boxRows, dishPackage, dishValue, shankDeal, shortPrice } from '../lib/dishPackage';

type DishBoxProps = {
  dishId: string;
  price: number;
  /** Live menu price of a dish, for the value breakdown. */
  priceOf: (dishId: string) => number | null | undefined;
};

/** "What's in the box": every item that comes with the dish, and what it is all worth. */
export function DishBox({ dishId, price, priceOf }: DishBoxProps) {
  const pkg = dishPackage(dishId);
  const value = dishValue(dishId, price, priceOf);
  const deal = shankDeal(dishId, price, priceOf);
  return (
    <section className="dish-box">
      {pkg && <h4>What's in the box</h4>}
      <ul>
        {boxRows(dishId, value).map((row) => (
          <li key={row.label} className={row.free ? 'free' : undefined}>
            <span aria-hidden="true">✓</span>
            <div>{row.label}</div>
            {row.amount !== undefined && (
              <b>
                {row.free ? (
                  <>
                    <s>{shortPrice(row.amount)}</s> FREE
                  </>
                ) : (
                  shortPrice(row.amount)
                )}
              </b>
            )}
          </li>
        ))}
      </ul>
      {/* The only place a dish page shows its price: always after everything in the box. */}
      <dl className="dish-box-value">
        {value && (
          <div className="total">
            <dt>Total value</dt>
            <dd>{shortPrice(value.total)}</dd>
          </div>
        )}
        <div className="pay">
          <dt>You pay</dt>
          <dd>{shortPrice(price)}</dd>
        </div>
        {deal && (
          <div className="each">
            <dt>
              Price per shank
              <small>
                Save {shortPrice(deal.saveEach)} on each, {shortPrice(deal.saveTotal)} in total
              </small>
            </dt>
            <dd>
              <s>{shortPrice(deal.regular)}</s> <strong>{shortPrice(deal.each)}</strong>
            </dd>
          </div>
        )}
      </dl>
    </section>
  );
}
