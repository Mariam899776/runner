/**
 * The RUNNER demo catalogue: one source of truth for the seed and for the product art.
 *
 * Every product here has its own openly licensed studio photograph with no visible
 * third-party logo, and exactly one colourway, named for the colour in that photo, so
 * a colour swatch never shows a different shoe. The free photo pool that meets those
 * rules is small, so the catalogue is deliberately short: seven honest products beat
 * thirty cards repeating the same borrowed pair.
 */
const P = (name, category, gender, price, discountPrice, color, specs, tags, extra = {}) => ({
  name, category, gender, price, discountPrice,
  colors: [color],
  specs, tags,
  rating: 4, numReviews: 0, stock: 'high', featured: false, newArrival: false, ...extra,
});

export const CATALOGUE = [
  P('Velocity 01', 'Running Shoes', 'men', 18900, 14900,
    { name: 'Crimson', hex: '#D7263D' },
    { upper: 'Engineered mesh', sole: 'Carbon plate foam', weight: '238 g', drop: '8 mm', cushioning: 'High' },
    ['running', 'carbon', 'speed'], { featured: true, rating: 4.8, numReviews: 62 }),
  P('Pace 02', 'Running Shoes', 'unisex', 22900, 18900,
    { name: 'Chalk', hex: '#EFEAE3' },
    { upper: 'Monofilament mesh', sole: 'Supercritical foam', weight: '221 g', drop: '6 mm', cushioning: 'High' },
    ['racing', 'marathon', 'light'], { newArrival: true, rating: 4.9, numReviews: 28 }),
  P('Daily Miles', 'Running Shoes', 'women', 12900, 9900,
    { name: 'White', hex: '#F4F1EC' },
    { upper: 'Recycled knit', sole: 'EVA carrier foam', weight: '265 g', drop: '10 mm', cushioning: 'Medium' },
    ['running', 'daily', 'value'], { rating: 4.4, numReviews: 53 }),
  P('Tempo Shift', 'Running Shoes', 'women', 16900, null,
    { name: 'Mist', hex: '#D9D6D2' },
    { upper: 'Engineered mesh', sole: 'Nylon plate foam', weight: '224 g', drop: '7 mm', cushioning: 'Medium' },
    ['running', 'tempo', 'speed'], { newArrival: true, rating: 4.6, numReviews: 19 }),
  P('Nightline Street', 'Sneakers', 'unisex', 13900, null,
    { name: 'Onyx', hex: '#141414' },
    { upper: 'Suede and leather', sole: 'Vulcanised rubber', weight: '330 g', drop: '10 mm', cushioning: 'Medium' },
    ['lifestyle', 'street', 'suede'], { featured: true, rating: 4.6, numReviews: 48 }),
  P('Metro Low', 'Sneakers', 'men', 12900, 10900,
    { name: 'Scarlet', hex: '#C81E2B' },
    { upper: 'Full-grain leather', sole: 'Cupsole rubber', weight: '344 g', drop: '10 mm', cushioning: 'Medium' },
    ['lifestyle', 'leather', 'smart'], { rating: 4.4, numReviews: 15 }),
  P('Apex Trainer', 'Sports Shoes', 'unisex', 15900, 12900,
    { name: 'Shadow', hex: '#1B1B1B' },
    { upper: 'Ripstop textile', sole: 'Stable EVA', weight: '281 g', drop: '6 mm', cushioning: 'Medium' },
    ['training', 'gym', 'stability'], { featured: true, rating: 4.7, numReviews: 44 }),
];

export const slugFor = (name) => name.toLowerCase().replace(/[^a-z0-9]+/g, '-');

export default CATALOGUE;
