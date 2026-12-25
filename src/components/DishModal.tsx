import React, { useEffect, useState } from 'react';
import type { Dish } from '../types';
import { SUPABASE_DISH_MAP, isShankOffer } from '../lib/dishMap';
import { SINGLE_MAIN_DELIVERY_FEE, deliveryFeeFor } from '../lib/deliveryFee';
import { dishPackage, shortPrice, dishValue } from '../lib/dishPackage';
import { PLATTER_ID, platterFromParam, platterMenu, platterPrice, platterToParam } from '../lib/platter';
import { optimizedImage } from '../lib/img';
import { getAppDishUrl } from '../lib/constants';
import { trackInitiateCheckout } from '../lib/metaPixel';
import { DeliveryNote } from './DeliveryNote';
import { DishBox } from './DishBox';
import { PlatterBuilder } from './PlatterBuilder';

type DishModalProps = {
  dish: Dish;
  /** The live menu, used to price the same food bought separately. */
  dishes: Dish[];
  remainingStock?: number | null;
  onClose: () => void;
};

/**
 * The dish page: photo, price, everything in the box, delivery, and one Order
 * button. Sides and quantity are picked in the app, where the order is paid.
 */
export const DishModal: React.FC<DishModalProps> = ({ dish, dishes, remainingStock, onClose }) => {
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    window.addEventListener('keydown', onKey);
    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener('keydown', onKey);
    };
  }, [onClose]);

  const isPlatter = dish.id === PLATTER_ID;
  const [platter, setPlatter] = useState(() => platterFromParam(''));
  const extrasMenu = platterMenu(
    new Map((dish.variationGroups || []).flatMap((group) => group.options.map((opt) => [opt.id, opt.priceDelta]))),
  );
  const orderPrice = isPlatter ? platterPrice(platter, dish.price, extrasMenu).total : dish.price;

  const isSoldOut = remainingStock === 0;
  const fewLeft = remainingStock != null && remainingStock > 0 && remainingStock < 5;
  const isSide = dish.category === 'sides';
  const dayAhead = (dish.leadTimeDays ?? 0) > 0;
  const pkg = dishPackage(dish.id);
  const priceOf = (id: string) => dishes.find((d) => d.id === id)?.price;

  const fee = deliveryFeeFor([{ dishId: SUPABASE_DISH_MAP[dish.id] || dish.id, quantity: 1 }]);
  const timingText = dayAhead
    ? 'Order at least a day ahead. Delivered 10 AM to 2 PM or 5 to 8:50 PM.'
    : 'Order by 3 PM for delivery today, 5 to 8:50 PM, or pick a later date.';

  return (
    <div className="modal-overlay dish-page-overlay" onClick={onClose}>
      <div
        className="paper-card dish-page"
        role="dialog"
        aria-modal="true"
        aria-label={dish.name}
        onClick={(e) => e.stopPropagation()}
      >
        <div className="dish-page-scroll">
          <div className="dish-page-photo" style={{ height: isShankOffer(dish) ? 320 : 250 }}>
            <img src={optimizedImage(dish.image, 1080)} alt={dish.name} />
            <button type="button" className="dish-page-back" onClick={onClose}>
              ← Back to menu
            </button>
          </div>

          <div className="dish-page-body">
            <h3>{dish.name}</h3>
            <div className="dish-page-tags">
              {pkg?.serves && <span>👥 Serves {pkg.serves}</span>}
              <span>100% halal</span>
              {isSoldOut && <span className="alert">Sold out today</span>}
              {fewLeft && <span className="alert">Only {remainingStock} left today</span>}
            </div>

            <p>{dish.description}</p>

            {isPlatter ? (
              <PlatterBuilder fullSetPrice={dish.price} menu={extrasMenu} choice={platter} onChange={setPlatter} />
            ) : (
              <DishBox dishId={dish.id} price={dish.price} priceOf={priceOf} />
            )}
            {/* Free delivery is already a row in the box; the note is for a fee, or a box without values. */}
            {!isPlatter && (fee > 0 || !dishValue(dish.id, dish.price, priceOf, SINGLE_MAIN_DELIVERY_FEE)) && (
              <DeliveryNote fee={fee} isSide={isSide} />
            )}

            {!isPlatter && dish.variationGroups?.filter((group) => group.options.length > 1).map((group) => (
              <section key={group.id} className="dish-page-options">
                <h4>Pick your side in the app</h4>
                {group.options.map((opt) => (
                  <div key={opt.id}>
                    <span>{opt.name}</span>
                    <strong>{opt.priceDelta > 0 ? `+${shortPrice(opt.priceDelta)}` : 'Included'}</strong>
                  </div>
                ))}
              </section>
            ))}

            <ul className="dish-page-delivery">
              <li>🕔 {timingText}</li>
            </ul>
          </div>
        </div>

        <div className="dish-page-order">
          {isSoldOut ? (
            <button type="button" className="btn" disabled>
              Sold out today
            </button>
          ) : (
            <a
              href={getAppDishUrl(dish.id, isPlatter ? platterToParam(platter) : undefined)}
              target="_blank"
              rel="noopener noreferrer"
              className="btn btn-rust"
              onClick={() =>
                trackInitiateCheckout(
                  [{ dishId: dish.id, name: dish.name, unitPrice: orderPrice, quantity: 1 }],
                  orderPrice,
                )
              }
            >
              Order now
            </a>
          )}
        </div>
      </div>
    </div>
  );
};
