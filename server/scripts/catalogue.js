/**
 * The RUNNER catalogue: one source of truth for the seed and for the product art.
 *
 * Each product uses one distinct, openly licensed photograph of a real shoe, and exactly one
 * colourway whose name and hex come from the shoe in that photograph. No photograph is reused,
 * and no colour is invented, so a swatch always matches the shoe beside it. The photos are stock
 * photographs of other makers' shoes, not RUNNER product shots; see IMAGE-CREDITS.md.
 */
const P = (name, category, gender, price, discountPrice, color, specs, tags, extra = {}) => ({
  name, category, gender, price, discountPrice,
  colors: [color], specs, tags,
  stock: 'high', ...extra,
});

export const CATALOGUE = [
  P('Velocity 01', 'Running Shoes', 'men', 18900, 14900,
    { name: 'Mist', hex: '#ABAAA8' },
    { upper: 'Engineered knit', sole: 'Carbon plate foam', weight: '238 g', drop: '8 mm', cushioning: 'High' },
    ['running', 'carbon', 'speed'], { rating: 4.8, numReviews: 62, featured: true }),
  P('Pace 02', 'Running Shoes', 'unisex', 22900, 18900,
    { name: 'Onyx', hex: '#333739' },
    { upper: 'Monofilament knit', sole: 'Supercritical foam', weight: '221 g', drop: '6 mm', cushioning: 'High' },
    ['racing', 'marathon', 'light'], { rating: 4.9, numReviews: 28, newArrival: true }),
  P('Daily Miles', 'Running Shoes', 'women', 12900, 9900,
    { name: 'Grey', hex: '#D8D3C1' },
    { upper: 'Recycled knit', sole: 'EVA carrier foam', weight: '265 g', drop: '10 mm', cushioning: 'Medium' },
    ['running', 'daily', 'value'], { rating: 4.4, numReviews: 53 }),
  P('Tempo Shift', 'Running Shoes', 'women', 16900, null,
    { name: 'Rose', hex: '#C19692' },
    { upper: 'Engineered mesh', sole: 'Nylon plate foam', weight: '224 g', drop: '7 mm', cushioning: 'Medium' },
    ['running', 'tempo', 'speed'], { rating: 4.6, numReviews: 19, newArrival: true }),
  P('Nightline Street', 'Sneakers', 'unisex', 13900, null,
    { name: 'Graphite', hex: '#464245' },
    { upper: 'Suede and mesh', sole: 'Chunky rubber', weight: '330 g', drop: '10 mm', cushioning: 'Medium' },
    ['lifestyle', 'street', 'chunky'], { rating: 4.6, numReviews: 48, featured: true }),
  P('Metro Low', 'Sneakers', 'men', 12900, 10900,
    { name: 'Navy', hex: '#4F556C' },
    { upper: 'Cotton canvas', sole: 'Vulcanised rubber', weight: '318 g', drop: '10 mm', cushioning: 'Low' },
    ['lifestyle', 'canvas', 'classic'], { rating: 4.4, numReviews: 15 }),
  P('Canvas Day', 'Sneakers', 'women', 9900, null,
    { name: 'Chalk', hex: '#C5C1BF' },
    { upper: 'Organic canvas', sole: 'Vulcanised rubber', weight: '286 g', drop: '10 mm', cushioning: 'Low' },
    ['lifestyle', 'canvas', 'summer'], { rating: 4.2, numReviews: 31 }),
  P('Court Classic', 'Sneakers', 'men', 11900, null,
    { name: 'Cream', hex: '#B09B89' },
    { upper: 'Canvas', sole: 'Gum rubber', weight: '318 g', drop: '10 mm', cushioning: 'Low' },
    ['lifestyle', 'canvas', 'gum sole'], { rating: 4.3, numReviews: 22 }),
  P('Studio Low', 'Sneakers', 'women', 13900, null,
    { name: 'Blush', hex: '#CEB3A8' },
    { upper: 'Canvas', sole: 'Vulcanised rubber', weight: '296 g', drop: '10 mm', cushioning: 'Low' },
    ['lifestyle', 'canvas', 'pastel'], { rating: 4.5, numReviews: 12 }),
  P('Bone Runner', 'Sneakers', 'unisex', 14900, null,
    { name: 'Bone', hex: '#BBAB9B' },
    { upper: 'Canvas slip-on', sole: 'Gum rubber', weight: '280 g', drop: '10 mm', cushioning: 'Low' },
    ['lifestyle', 'slip-on', 'summer'], { rating: 4.5, numReviews: 26 }),
  P('Apex Trainer', 'Sports Shoes', 'unisex', 15900, 12900,
    { name: 'Black', hex: '#4F504E' },
    { upper: 'Heavy canvas', sole: 'Vulcanised rubber', weight: '340 g', drop: '10 mm', cushioning: 'Low' },
    ['training', 'gym', 'canvas'], { rating: 4.7, numReviews: 44, featured: true }),
  P('Court Grip', 'Sports Shoes', 'men', 13900, null,
    { name: 'Silver', hex: '#B2A89B' },
    { upper: 'Leather', sole: 'Cupsole rubber', weight: '352 g', drop: '10 mm', cushioning: 'Medium' },
    ['court', 'indoor', 'leather'], { rating: 4.4, numReviews: 18 }),
  P('Rim High', 'Basketball', 'men', 19900, 17900,
    { name: 'White', hex: '#B8B9BB' },
    { upper: 'Leather high-top', sole: 'Cupsole rubber', weight: '402 g', drop: '9 mm', cushioning: 'Medium' },
    ['basketball', 'high-top', 'leather'], { rating: 4.7, numReviews: 38, featured: true }),

  // Kids and trail. Same rule as above: one photograph per product, and the copy
  // stays with what that photograph shows instead of inventing materials or numbers.
  P('Little Runner 01', 'Sneakers', 'kids', 6900, null,
    { name: 'Oat', hex: '#D9D2C2' },
    { upper: 'Synthetic leather and mesh', sole: 'Rubber', weight: '', drop: '', cushioning: '' },
    ['kids', 'school', 'everyday'], {
      rating: 0, numReviews: 0,
      desc: "A soft everyday kids' shoe with two hook-and-loop straps, a padded collar and a flexible rubber sole. The heel pull tabs help small hands get them on.",
    }),
  P('Playground 02', 'Sports Shoes', 'kids', 7900, 6900,
    { name: 'Violet', hex: '#7B4B8E' },
    { upper: 'Mesh with a padded collar', sole: 'Rubber', weight: '', drop: '', cushioning: '' },
    ['kids', 'playground', 'sport'], {
      rating: 0, numReviews: 0,
      desc: 'A bright kids trainer with a padded collar, bungee lacing and a hook-and-loop strap over the top. The outsole is cut deep for grip on wet playgrounds.',
    }),
  P('School Day 03', 'Sports Shoes', 'kids', 6400, null,
    { name: 'Silver', hex: '#B2B3B5' },
    { upper: 'Mesh and synthetic overlays', sole: 'Rubber', weight: '', drop: '', cushioning: '' },
    ['kids', 'school', 'lace-up'], {
      rating: 0, numReviews: 0,
      desc: "A lace-up kids' shoe with a mesh upper, a padded red lining and a rubber outsole. The kind of shape that survives a whole school week.",
    }),
  P('Ridge Line 01', 'Trail', 'men', 17900, null,
    { name: 'Taupe', hex: '#9A8F82' },
    { upper: 'Reinforced mesh', sole: 'Lugged rubber', weight: '', drop: '', cushioning: '' },
    ['trail', 'off-road', 'grip'], {
      rating: 0, numReviews: 0,
      desc: 'A low-profile trail shoe with a wide toe box, a rubber toe bumper and a deep lugged outsole for loose ground. The upper is mesh with a reinforced cage around the midfoot.',
    }),
  P('Summit Grip 02', 'Trail', 'unisex', 16900, 14900,
    { name: 'Sage', hex: '#8A8E7A' },
    { upper: 'Knit and mesh', sole: 'Wrapped rubber', weight: '', drop: '', cushioning: '' },
    ['trail', 'all-terrain', 'grip'], {
      rating: 0, numReviews: 0,
      desc: 'A trail runner with a knit-and-mesh upper, a reinforced toe bumper and a rubber outsole that wraps up around the heel and forefoot.',
    }),
  P('Switchback 03', 'Trail', 'men', 19900, null,
    { name: 'Black', hex: '#2F2F31' },
    { upper: 'Closed mesh', sole: 'Lugged rubber', weight: '', drop: '', cushioning: '' },
    ['trail', 'technical', 'grip'], {
      rating: 0, numReviews: 0,
      desc: 'A technical trail shoe with quick-pull lacing, a protective toe cap and a lugged rubber outsole. The closed mesh upper keeps grit out on long descents.',
    }),
];

export const slugFor = (name) => name.toLowerCase().replace(/[^a-z0-9]+/g, '-');

export default CATALOGUE;
