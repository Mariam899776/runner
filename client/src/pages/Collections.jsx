import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { getCategories, listProducts } from '../services/catalog.js';

const GENDERS = [
  { slug: 'men', label: "Men's shoes", to: '/men' },
  { slug: 'women', label: "Women's shoes", to: '/women' },
  { slug: 'kids', label: "Kids' shoes", to: '/kids' },
];

const CATEGORY_TO = {
  'running-shoes': '/running',
  sneakers: '/sneakers',
  'sports-shoes': '/sports',
};

export default function Collections() {
  const [categories, setCategories] = useState(null);
  const [genders, setGenders] = useState(null);

  useEffect(() => {
    let alive = true;
    getCategories()
      .then((res) => { if (alive) setCategories(res.data.categories || []); })
      .catch(() => { if (alive) setCategories([]); });
    Promise.all(GENDERS.map((g) => listProducts({ gender: g.slug, limit: 48 }).then((res) => res.data.length).catch(() => 0)))
      .then((counts) => {
        if (!alive) return;
        setGenders(GENDERS.map((g, i) => ({ ...g, count: counts[i] })).filter((g) => g.count > 0));
      });
    return () => { alive = false; };
  }, []);

  const liveCategories = (categories || []).filter((c) => (c.productCount ?? 0) > 0);

  return (
    <div className="shell py-12">
      <p className="eyebrow">Collections</p>
      <h1 className="mt-2 font-display text-4xl md:text-5xl">Pick a lane.</h1>
      <p className="mt-3 max-w-xl text-sm text-white/50">
        Every collection below has shoes in stock right now. We add new drops as they arrive.
      </p>

      {categories === null || genders === null ? (
        <div className="mt-10 grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {[0, 1, 2, 3].map((i) => <div key={i} className="h-40 animate-pulse rounded-2xl bg-white/5" />)}
        </div>
      ) : (
        <>
          <div className="mt-10 grid gap-4 md:grid-cols-2 lg:grid-cols-3">
            {liveCategories.map((c) => (
              <Link key={c._id} to={CATEGORY_TO[c.slug] || `/shop?category=${c.slug}`}
                className="group rounded-2xl border border-white/10 bg-white/[0.03] p-6 transition hover:border-accent/60">
                <p className="font-display text-2xl">{c.name}</p>
                <p className="mt-1 text-sm text-white/50">{c.productCount} {c.productCount === 1 ? 'style' : 'styles'}</p>
                <span className="mt-6 inline-block text-xs uppercase tracking-wider text-accent">Shop {c.name}</span>
              </Link>
            ))}
            {genders.map((g) => (
              <Link key={g.slug} to={g.to}
                className="group rounded-2xl border border-white/10 bg-white/[0.03] p-6 transition hover:border-accent/60">
                <p className="font-display text-2xl">{g.label}</p>
                <p className="mt-1 text-sm text-white/50">{g.count} {g.count === 1 ? 'style' : 'styles'}</p>
                <span className="mt-6 inline-block text-xs uppercase tracking-wider text-accent">Shop {g.label.toLowerCase()}</span>
              </Link>
            ))}
          </div>
          {liveCategories.length === 0 && genders.length === 0 && (
            <p className="mt-10 text-sm text-white/50">No collections are live yet. <Link to="/shop" className="text-accent">Browse everything</Link>.</p>
          )}
        </>
      )}
    </div>
  );
}
