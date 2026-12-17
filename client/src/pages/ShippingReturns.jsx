export default function ShippingReturns() {
  return (
    <div className="shell max-w-3xl py-16 prose-invert">
      <p className="eyebrow">Support</p>
      <h1 className="mt-2 font-display text-4xl">Shipping &amp; returns</h1>
      <div className="mt-8 space-y-8 text-sm leading-relaxed text-white/60">
        <section>
          <h2 className="font-display text-xl text-white">Delivery options</h2>
          <ul className="mt-3 space-y-2">
            <li>Standard: 2–4 working days. Free over $150, otherwise $5.99.</li>
            <li>Express: next working day where available. $14.99.</li>
            <li>Cash on delivery is available on every order.</li>
          </ul>
        </section>
        <section>
          <h2 className="font-display text-xl text-white">Where we ship</h2>
          <p className="mt-3">Egypt nationwide today. International delivery is quoted per order — contact us with your address and we will send a price before you pay.</p>
        </section>
        <section>
          <h2 className="font-display text-xl text-white">Returns</h2>
          <p className="mt-3">30 days from delivery, unworn and in the original box with the tags attached. Start a return from your account or by emailing hello@runner.store with your order number. Refunds go back to the original payment method within five working days of the shoes arriving back.</p>
        </section>
        <section>
          <h2 className="font-display text-xl text-white">Exchanges</h2>
          <p className="mt-3">Wrong size? We swap it once for free within 30 days, subject to stock. If the size you want has sold out, we refund instead.</p>
        </section>
        <section>
          <h2 className="font-display text-xl text-white">Warranty</h2>
          <p className="mt-3">Two years on the sole and stitching against manufacturing defects. Normal wear, scuffs and dirt are not defects.</p>
        </section>
      </div>
    </div>
  );
}
