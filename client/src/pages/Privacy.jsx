export default function Privacy() {
  return (
    <div className="shell max-w-3xl py-16">
      <p className="eyebrow">Legal</p>
      <h1 className="mt-2 font-display text-4xl">Privacy policy</h1>
      <div className="mt-8 space-y-6 text-sm leading-relaxed text-white/60">
        <p>Last updated {new Date().toLocaleDateString('en-GB', { day: '2-digit', month: 'long', year: 'numeric' })}.</p>
        <section><h2 className="font-display text-xl text-white">What we collect</h2><p className="mt-2">Your name, email, phone, delivery address and order history. Passwords are stored only as a bcrypt hash; we never see them. If you subscribe, we store your email address.</p></section>
        <section><h2 className="font-display text-xl text-white">Why we collect it</h2><p className="mt-2">To take payment, deliver your order, handle returns, and answer your messages. Newsletter email is used only for drops you asked to hear about.</p></section>
        <section><h2 className="font-display text-xl text-white">Who sees it</h2><p className="mt-2">Store admins can see orders and customer details to fulfil them. Couriers see the delivery address and phone number. Payment providers see the amount, never your card details, because cards are handled by the provider.</p></section>
        <section><h2 className="font-display text-xl text-white">Your rights</h2><p className="mt-2">Ask for a copy of your data, correction, or deletion at hello@runner.store and we will action it within 30 days.</p></section>
        <section><h2 className="font-display text-xl text-white">Cookies</h2><p className="mt-2">One session cookie to keep you signed in. Your bag is kept in your browser until you sign in, when it moves to your account.</p></section>
      </div>
    </div>
  );
}
