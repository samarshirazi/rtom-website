import { dishPackage } from '../lib/dishPackage';

/** "What's in the box": every item that comes with the dish. */
export function DishBox({ dishId }: { dishId: string }) {
  const pkg = dishPackage(dishId);
  if (!pkg) return null;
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
    </section>
  );
}
