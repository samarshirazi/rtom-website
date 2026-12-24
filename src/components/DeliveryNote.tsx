type DeliveryNoteProps = {
  /** Delivery fee in dollars for one of this dish; 0 is free. */
  fee: number;
  isSide?: boolean;
};

/** The bold delivery line on a dish page: green when free, amber when charged. */
export function DeliveryNote({ fee, isSide = false }: DeliveryNoteProps) {
  if (isSide) {
    return (
      <div className="delivery-note charged">
        <strong>🚚 Comes with your main dish</strong>
        <span>Delivery is $7 with one single main, FREE with two or more.</span>
      </div>
    );
  }
  return fee === 0 ? (
    <div className="delivery-note free">
      <strong>🚚 FREE delivery</strong>
      <span>Anywhere in Edmonton</span>
    </div>
  ) : (
    <div className="delivery-note charged">
      <strong>🚚 + ${fee} delivery</strong>
      <span>FREE when you order two or more mains</span>
    </div>
  );
}
