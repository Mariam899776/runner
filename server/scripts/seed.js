/**
 * Seeds RUNNER with realistic demo data.
 *   node scripts/seed.js            (adds anything missing, never duplicates)
 *   node scripts/seed.js --reset    (drops the store collections first)
 */
// Load .env when dotenv is installed (local runs); the platform supplies env in production.
await import('dotenv/config').catch(() => {});
import mongoose from 'mongoose';
import { connectDB } from '../config/db.js';
import User from '../models/User.js';
import Brand from '../models/Brand.js';
import Category from '../models/Category.js';
import Product from '../models/Product.js';
import Order from '../models/Order.js';
import Review from '../models/Review.js';
import Coupon from '../models/Coupon.js';
import Promotion from '../models/Promotion.js';
import Subscriber from '../models/Subscriber.js';
import Message from '../models/Message.js';
import Cart from '../models/Cart.js';
import Wishlist from '../models/Wishlist.js';
import { CATALOGUE, slugFor } from './catalogue.js';

const reset = process.argv.includes('--reset');

const BRANDS = [
  { name: 'RUNNER', description: 'Our own line, built in-house.' },
  { name: 'RUNNER Pro', description: 'Race-day equipment for the fastest sessions.' },
  { name: 'RUNNER Studio', description: 'Lifestyle silhouettes with the same engineering.' },
];

const CATEGORIES = [
  { name: 'Running Shoes', kind: 'sport', order: 1, description: 'Cushioned, light, built for the road.' },
  { name: 'Sneakers', kind: 'lifestyle', order: 2, description: 'Everyday silhouettes, black on orange.' },
  { name: 'Sports Shoes', kind: 'sport', order: 3, description: 'Training, court and gym.' },
  { name: 'Basketball', kind: 'sport', order: 4, description: 'High-tops with ankle support.' },
  { name: 'Trail', kind: 'sport', order: 5, description: 'Grip for the rough stuff.' },
];

const ADULT_SIZES = ['38', '39', '40', '41', '42', '43', '44', '45'];
const KID_SIZES = ['28', '29', '30', '31', '32', '33', '34', '35'];

const sizesFor = (gender) => (gender === 'kids' ? KID_SIZES : ADULT_SIZES);

// Stock is generated so the shop has healthy sizes, a few thin ones and a
// low-stock product the admin inventory screen can flag.
function stockFor(product, colorIndex, sizeIndex, colorCount, sizeCount) {
  if (product.stock === 'out') return 0;
  if (product.stock === 'low') return sizeIndex % 2 === 0 ? 1 : 2;
  const centre = Math.floor(sizeCount / 2);
  const spread = Math.max(0, 18 - Math.abs(sizeIndex - centre) * 4);
  return Math.max(2, spread - colorIndex * 2);
}

export async function run({ disconnect = true, adminPassword = process.env.ADMIN_PASSWORD } = {}) {
  await connectDB();

  if (reset) {
    await Promise.all([
      Product.deleteMany({}), Category.deleteMany({}), Brand.deleteMany({}),
      Order.deleteMany({}), Review.deleteMany({}), Coupon.deleteMany({}),
      Promotion.deleteMany({}), Subscriber.deleteMany({}), Message.deleteMany({}),
      Cart.deleteMany({}), Wishlist.deleteMany({}),
    ]);
    await User.deleteMany({ email: { $ne: process.env.ADMIN_EMAIL || 'admin@runner.store' } });
    console.log('Collections cleared.');
  }

  const brandDocs = {};
  for (const b of BRANDS) {
    brandDocs[b.name] = await Brand.findOneAndUpdate(
      { slug: b.name.toLowerCase().replace(/[^a-z0-9]+/g, '-') },
      { ...b, slug: b.name.toLowerCase().replace(/[^a-z0-9]+/g, '-') },
      { upsert: true, new: true, setDefaultsOnInsert: true }
    );
  }

  const categoryDocs = {};
  for (const c of CATEGORIES) {
    const s = c.name.toLowerCase().replace(/[^a-z0-9]+/g, '-');
    categoryDocs[c.name] = await Category.findOneAndUpdate(
      { slug: s }, { ...c, slug: s }, { upsert: true, new: true, setDefaultsOnInsert: true }
    );
  }

  let created = 0;
  for (const p of CATALOGUE) {
    const s = slugFor(p.name);
    const exists = await Product.findOne({ slug: s });

    const brand = ['Running Shoes', 'Basketball', 'Trail'].includes(p.category)
      ? brandDocs['RUNNER Pro']
      : (p.category === 'Sneakers' ? brandDocs['RUNNER Studio'] : brandDocs['RUNNER']);
    const sizes = sizesFor(p.gender);
    const images = p.colors.map((_, i) => `/images/products/${s}-${i}.jpg`);
    const variants = [];
    p.colors.forEach((color, ci) => {
      sizes.forEach((size, si) => {
        variants.push({
          color: color.name,
          size,
          stock: stockFor(p, ci, si, p.colors.length, sizes.length),
          sku: `${s.slice(0, 12).toUpperCase()}-${color.name.slice(0, 3).toUpperCase()}-${size}`,
        });
      });
    });

    const fields = {
      name: p.name,
      slug: s,
      sku: `RN-${s.slice(0, 10).toUpperCase()}`,
      description: p.desc || `${p.name} is built for ${p.tags.join(', ')}. ${p.specs.upper} upper on a ${p.specs.sole.toLowerCase()} sole, ${p.specs.weight} in a size 42, ${p.specs.drop} drop. Tested on the road and in the gym before it earned the RUNNER badge.`,
      shortDescription: p.desc ? `${p.specs.upper}, ${p.specs.sole.toLowerCase()}.`.slice(0, 240) : `${p.specs.cushioning} cushioning, ${p.specs.weight}.`,
      brand: brand._id,
      category: categoryDocs[p.category]._id,
      gender: p.gender,
      price: p.price,
      discountPrice: p.discountPrice,
      images,
      model3d: { url: '', poster: images[0], license: '' },
      colors: p.colors.map((c, i) => ({ ...c, image: images[i] })),
      sizes,
      variants,
      specs: p.specs,
      tags: p.tags,
      featured: p.featured,
      newArrival: p.newArrival,
      soldCount: 10 + (p.numReviews || 0),
      rating: p.rating || 0,
      numReviews: p.numReviews || 0,
    };
    await Product.findOneAndUpdate({ slug: s }, { $set: fields }, { upsert: true, new: true, setDefaultsOnInsert: true });
    created += 1;
  }
  // Anything that is no longer in the catalogue (or has no photo behind it) goes.
  const keep = CATALOGUE.map((p) => slugFor(p.name));
  const pruned = await Product.deleteMany({ slug: { $nin: keep } });
  console.log(`Products upserted: ${created}, removed: ${pruned.deletedCount || 0}`);

  await Coupon.findOneAndUpdate(
    { code: 'MOVE10' },
    { code: 'MOVE10', type: 'percent', value: 10, minSubtotal: 5000, maxUses: 500, active: true, description: '10% off your first order' },
    { upsert: true }
  );
  await Coupon.findOneAndUpdate(
    { code: 'RUNFREE' },
    { code: 'RUNFREE', type: 'fixed', value: 1500, minSubtotal: 15000, maxUses: 200, active: true, description: '$15 off orders over $150' },
    { upsert: true }
  );

  await Promotion.findOneAndUpdate(
    { title: 'Move beyond limits' },
    {
      title: 'Move beyond limits',
      subtitle: 'Free standard shipping over $150 and 30-day returns on every pair.',
      code: 'MOVE10',
      ctaLabel: 'Shop the drop',
      ctaHref: '/shop',
      placement: 'banner',
      active: true,
    },
    { upsert: true }
  );

  const adminEmail = process.env.ADMIN_EMAIL || 'admin@runner.store';
  const existingAdmin = await User.findOne({ email: adminEmail });
  if (!existingAdmin) {
    if (!adminPassword) {
      console.warn(`[seed] ADMIN_PASSWORD not set: create ${adminEmail} later with a password of your own.`);
    } else {
      const admin = new User({ name: 'RUNNER Admin', email: adminEmail, role: 'admin' });
      await admin.setPassword(adminPassword);
      await admin.save();
      console.log(`Admin created: ${adminEmail}`);
    }
  }

  const demoEmail = process.env.DEMO_EMAIL || 'demo@runner.store';
  const demoPassword = process.env.DEMO_PASSWORD || 'RunnerDemo2026';
  if (!(await User.findOne({ email: demoEmail }))) {
    const demo = new User({ name: 'Demo Runner', email: demoEmail, role: 'customer' });
    await demo.setPassword(demoPassword);
    await demo.save();
    console.log(`Demo customer created: ${demoEmail} / ${demoPassword}`);
  }

  // Reviews across the catalogue so ratings are real numbers, not decoration.
  const demo = await User.findOne({ email: demoEmail });
  const reviewable = await Product.find({}).sort({ rating: -1 }).limit(18);
  const BODIES = [
    'Comfortable out of the box. Wore them for a 10k with no break-in and no blisters.',
    'The grip is the best part, wet pavement included. Fit is true to size.',
    'Light enough to forget about on long runs, still cushioned on the way back.',
    'Bought them for the gym and ended up wearing them all day. Sole is not too soft.',
    'Colour is exactly as pictured. Size up half if you have wide feet.',
  ];
  for (const [i, product] of reviewable.entries()) {
    if (!demo) break;
    const exists = await Review.findOne({ product: product._id, user: demo._id });
    if (exists) continue;
    await Review.create({
      product: product._id,
      user: demo._id,
      name: demo.name,
      rating: [5, 4, 5, 4, 3][i % 5],
      title: ['Great pair', 'Holds up well', 'Worth it', 'Solid everyday shoe', 'Good, with caveats'][i % 5],
      body: BODIES[i % BODIES.length],
      verifiedPurchase: i % 2 === 0,
      status: 'approved',
    });
    await Review.recalculate(product._id);
  }

  console.log('Seed complete.');
  if (disconnect) await mongoose.disconnect();
}

const invokedDirectly = process.argv[1] && process.argv[1].endsWith('seed.js');
if (invokedDirectly) {
  run().catch(async (err) => {
    console.error('Seed failed:', err.message);
    await mongoose.disconnect();
    process.exit(1);
  });
}
