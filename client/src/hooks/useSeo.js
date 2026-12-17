import { useEffect } from 'react';

const SITE = 'RUNNER';
const ORIGIN = typeof window === 'undefined' ? '' : window.location.origin;

function setMeta(attr, key, content) {
  if (!content) return;
  let el = document.head.querySelector(`meta[${attr}="${key}"]`);
  if (!el) {
    el = document.createElement('meta');
    el.setAttribute(attr, key);
    document.head.appendChild(el);
  }
  el.setAttribute('content', content);
}

/**
 * Per-page title, description, canonical and Open Graph tags, plus optional
 * JSON-LD structured data. One call per page keeps every route unique in search.
 */
export default function useSeo({ title, description, image, jsonLd, path }) {
  useEffect(() => {
    const full = title ? `${title} · ${SITE}` : `${SITE} — Move beyond limits`;
    document.title = full;
    setMeta('name', 'description', description);
    setMeta('property', 'og:title', full);
    setMeta('property', 'og:description', description);
    setMeta('property', 'og:type', jsonLd ? 'product' : 'website');
    setMeta('property', 'og:url', `${ORIGIN}${path || window.location.pathname}`);
    setMeta('name', 'twitter:card', 'summary_large_image');
    if (image) {
      const abs = image.startsWith('http') ? image : `${ORIGIN}${image}`;
      setMeta('property', 'og:image', abs);
      setMeta('name', 'twitter:image', abs);
    }

    let canonical = document.head.querySelector('link[rel="canonical"]');
    if (!canonical) {
      canonical = document.createElement('link');
      canonical.rel = 'canonical';
      document.head.appendChild(canonical);
    }
    canonical.href = `${ORIGIN}${path || window.location.pathname}`;

    const id = 'runner-jsonld';
    document.getElementById(id)?.remove();
    if (jsonLd) {
      const script = document.createElement('script');
      script.id = id;
      script.type = 'application/ld+json';
      script.textContent = JSON.stringify(jsonLd);
      document.head.appendChild(script);
    }
  }, [title, description, image, jsonLd, path]);
}

export const productJsonLd = (product) => ({
  '@context': 'https://schema.org',
  '@type': 'Product',
  name: product.name,
  description: product.shortDescription || product.description,
  image: product.images?.map((i) => `${ORIGIN}${i}`),
  sku: product.sku,
  brand: { '@type': 'Brand', name: product.brand?.name || 'RUNNER' },
  aggregateRating: product.numReviews
    ? { '@type': 'AggregateRating', ratingValue: product.rating, reviewCount: product.numReviews }
    : undefined,
  offers: {
    '@type': 'Offer',
    priceCurrency: product.currency || 'USD',
    price: ((product.discountPrice || product.price) / 100).toFixed(2),
    availability: product.variants?.some((v) => v.stock > 0)
      ? 'https://schema.org/InStock'
      : 'https://schema.org/OutOfStock',
    url: `${ORIGIN}/product/${product.slug}`,
  },
});
