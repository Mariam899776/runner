import { Link } from 'react-router-dom';
import Reveal from '../components/Reveal.jsx';

const MILESTONES = [
  { year: '2021', text: 'Two runners start prototyping in a garage in Cairo.' },
  { year: '2023', text: 'First production run of 300 pairs sells out in nine days.' },
  { year: '2025', text: 'Carbon plate program launches with the Velocity line.' },
  { year: '2026', text: 'Twelve silhouettes, shipped worldwide, still made in small runs.' },
];

export default function About() {
  return (
    <div className="shell py-16">
      <p className="eyebrow">About RUNNER</p>
      <h1 className="mt-3 max-w-3xl font-display text-4xl leading-tight md:text-6xl">
        Every step has a story. Ours starts with a complaint.
      </h1>
      <p className="mt-6 max-w-2xl text-sm leading-relaxed text-white/60">
        We wanted a shoe that looked fast and felt fast. Everything on the shelf was one or the other.
        So we built the pair we could not find: a carbon-plated foam midsole under an upper light enough
        to forget, finished in black and electric orange because nothing else reads as clearly at speed.
      </p>

      <div className="mt-14 grid gap-6 lg:grid-cols-3">
        {[
          { title: 'Small runs', body: 'We make hundreds, not millions. When a colourway is gone it stays gone.' },
          { title: 'Repairable', body: 'Stitched soles, replaceable laces, a two-year sole warranty on every pair.' },
          { title: 'Tested on roads', body: 'Every silhouette logs 1,200 km with real runners before it ships.' },
        ].map((item, i) => (
          <Reveal key={item.title} delay={i * 0.06} className="rounded-2xl border border-white/10 bg-ink-900 p-6">
            <p className="font-display text-xl">{item.title}</p>
            <p className="mt-2 text-sm text-white/60">{item.body}</p>
          </Reveal>
        ))}
      </div>

      <div className="mt-16 space-y-6">
        {MILESTONES.map((m) => (
          <div key={m.year} className="flex gap-6 border-t border-white/10 pt-6">
            <span className="font-display text-2xl text-accent">{m.year}</span>
            <p className="text-sm text-white/60">{m.text}</p>
          </div>
        ))}
      </div>

      <div className="mt-16 rounded-3xl border border-accent/30 bg-gradient-to-r from-accent/15 to-ink-900 p-8">
        <h2 className="font-display text-2xl">Move beyond limits.</h2>
        <p className="mt-2 max-w-xl text-sm text-white/60">The whole collection is one click away, and the sizing guide is on every product page.</p>
        <Link to="/shop" className="btn-primary mt-6">Shop the collection</Link>
      </div>
    </div>
  );
}
