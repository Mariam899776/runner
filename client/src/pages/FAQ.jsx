import { useState } from 'react';
import { ChevronDown } from 'lucide-react';

const FAQS = [
  { q: 'How do RUNNER shoes fit?', a: 'True to size for lifestyle and court shoes. For running, go up half a size if you are between sizes. Every product page has the full EU/UK/US/CM table.' },
  { q: 'How long does delivery take?', a: 'Standard delivery is 2–4 working days and free over $150. Express is next working day where the courier covers your area.' },
  { q: 'Can I pay cash on delivery?', a: 'Yes, everywhere we ship. Card payment is available once the store owner connects a payment provider.' },
  { q: 'What is your return policy?', a: '30 days from delivery, unworn and in the original box. We refund the full amount including standard shipping.' },
  { q: 'Do you repair shoes?', a: 'Every pair has a stitched, resolable sole. Contact us with your order number and we will quote a resole.' },
  { q: 'How do I track my order?', a: 'Use the Track order page with your order number and the email you ordered with. Tracking numbers appear there once the courier picks up.' },
  { q: 'Can I cancel an order?', a: 'Yes, from your account until it ships. Cancelling restores the stock immediately.' },
  { q: 'Are the reviews real?', a: 'Only signed-in customers can review, and reviews from verified purchases are marked. One review per customer per product.' },
];

export default function FAQ() {
  const [open, setOpen] = useState(0);
  return (
    <div className="shell max-w-3xl py-16">
      <p className="eyebrow">Support</p>
      <h1 className="mt-2 font-display text-4xl">Frequently asked questions</h1>
      <div className="mt-8 divide-y divide-white/10 border-y border-white/10">
        {FAQS.map((item, i) => (
          <div key={item.q}>
            <button type="button" onClick={() => setOpen(open === i ? -1 : i)} aria-expanded={open === i} className="flex w-full items-center justify-between gap-4 py-5 text-left">
              <span className="font-medium">{item.q}</span>
              <ChevronDown width={18} height={18} className={`shrink-0 text-accent transition-transform ${open === i ? 'rotate-180' : ''}`} />
            </button>
            {open === i && <p className="pb-5 text-sm text-white/60">{item.a}</p>}
          </div>
        ))}
      </div>
    </div>
  );
}
