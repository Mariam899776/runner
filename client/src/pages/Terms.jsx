export default function Terms() {
  return (
    <div className="shell max-w-3xl py-16">
      <p className="eyebrow">Legal</p>
      <h1 className="mt-2 font-display text-4xl">Terms &amp; conditions</h1>
      <div className="mt-8 space-y-6 text-sm leading-relaxed text-white/60">
        <section><h2 className="font-display text-xl text-white">Orders</h2><p className="mt-2">An order is an offer to buy. We accept it when we confirm it, and stock is reserved at that point. If an item sells out between your click and our confirmation, we cancel and refund in full.</p></section>
        <section><h2 className="font-display text-xl text-white">Prices</h2><p className="mt-2">Prices are shown in US dollars and include applicable taxes unless stated. Shipping is added at checkout and shown before you pay. Prices are recalculated on the server; the price you see at checkout is the price you pay.</p></section>
        <section><h2 className="font-display text-xl text-white">Payment</h2><p className="mt-2">Cash on delivery is available on every order. Card payments are handled by a payment provider and an order is only marked paid when that provider confirms it.</p></section>
        <section><h2 className="font-display text-xl text-white">Returns</h2><p className="mt-2">30-day returns as described on the Shipping &amp; returns page. Shoes must be unworn and in the original box.</p></section>
        <section><h2 className="font-display text-xl text-white">Accounts</h2><p className="mt-2">You are responsible for keeping your password to yourself. We may suspend accounts used for fraud, abuse or bulk scraping.</p></section>
        <section><h2 className="font-display text-xl text-white">Reviews</h2><p className="mt-2">Reviews must be your own experience of the product. We remove reviews that are abusive, off-topic or promotional.</p></section>
      </div>
    </div>
  );
}
