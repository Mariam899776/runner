/**
 * Seeds RUNNER with realistic demo data.
 *   node scripts/seed.js            (adds anything missing, never duplicates)
 *   node scripts/seed.js --reset    (drops the store collections first)
 */
import 'dotenv/config';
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

const SIZES = ['38', '39', '40', '41', '42', '43', '44', '45'];

const P = (name, category, gender, price, discountPrice, colors, specs, tags) => ({
  name, category, gender, price, discountPrice, colors, specs, tags,
});

const PRODUCTS = [
  P('Velocity 01', 'Running Shoes', 'men', 18900, 14900,
    [{ name: 'Ember', hex: '#FF5A1F' }, { name: 'Onyx', hex: '#0B0B0B' }],
    { upper: 'Engineered mesh', sole: 'Carbon plate foam', weight: '238 g', drop: '8 mm', cushioning: 'High' },
    ['running', 'carbon', 'speed']),
  P('Velocity 01 W', 'Running Shoes', 'women', 18900, null,
    [{ name: 'Ember', hex: '#FF5A1F' }, { name: 'Chalk', hex: '#E9E5DF' }],
    { upper: 'Engineered mesh', sole: 'Carbon plate foam', weight: '212 g', drop: '8 mm', cushioning: 'High' },
    ['running', 'carbon', 'speed']),
  P('Apex Trainer', 'Sports Shoes', 'unisex', 15900, 12900,
    [{ name: 'Onyx', hex: '#0B0B0B' }, { name: 'Ember', hex: '#FF5A1F' }],
    { upper: 'Ripstop textile', sole: 'Stable EVA', weight: '281 g', drop: '6 mm', cushioning: 'Medium' },
    ['training', 'gym', 'stability']),
  P('Nightline Street', 'Sneakers', 'unisex', 13900, null,
    [{ name: 'Onyx', hex: '#0B0B0B' }, { name: 'Ash', hex: '#6B6B6B' }],
    { upper: 'Suede and leather', sole: 'Vulcanised rubber', weight: '330 g', drop: '10 mm', cushioning: 'Medium' },
    ['lifestyle', 'street', 'suede']),
  P('Ember Court', 'Sports Shoes', 'women', 14500, 11900,
    [{ name: 'Ember', hex: '#FF5A1F' }, { name: 'Chalk', hex: '#E9E5DF' }],
    { upper: 'Perforated leather', sole: 'Court rubber', weight: '305 g', drop: '9 mm', cushioning: 'Medium' },
    ['court', 'tennis', 'lifestyle']),
  P('Trailbreak GTX', 'Trail', 'men', 21900, 17900,
    [{ name: 'Moss', hex: '#3B4A3A' }, { name: 'Onyx', hex: '#0B0B0B' }],
    { upper: 'Waterproof ripstop', sole: 'Lugged rubber', weight: '342 g', drop: '7 mm', cushioning: 'High' },
    ['trail', 'waterproof', 'grip']),
  P('Skyhook High', 'Basketball', 'men', 19900, null,
    [{ name: 'Onyx', hex: '#0B0B0B' }, { name: 'Ember', hex: '#FF5A1F' }],
    { upper: 'Knit collar, leather heel', sole: 'Air-cushioned rubber', weight: '395 g', drop: '10 mm', cushioning: 'High' },
    ['basketball', 'high-top', 'support']),
  P('Junior Sprint', 'Running Shoes', 'kids', 8900, 6900,
    [{ name: 'Ember', hex: '#FF5A1F' }, { name: 'Sky', hex: '#3FA9F5' }],
    { upper: 'Breathable mesh', sole: 'Flexible foam', weight: '168 g', drop: '6 mm', cushioning: 'Medium' },
    ['kids', 'running', 'school']),
  P('Pace 02', 'Running Shoes', 'unisex', 22900, 18900,
    [{ name: 'Chalk', hex: '#E9E5DF' }, { name: 'Ember', hex: '#FF5A1F' }],
    { upper: 'Monofilament mesh', sole: 'Supercritical foam', weight: '221 g', drop: '6 mm', cushioning: 'High' },
    ['racing', 'marathon', 'light']),
  P('Studio Slip', 'Sneakers', 'women', 11900, null,
    [{ name: 'Chalk', hex: '#E9E5DF' }, { name: 'Onyx', hex: '#0B0B0B' }],
    { upper: 'Knit slip-on', sole: 'EVA', weight: '198 g', drop: '8 mm', cushioning: 'Medium' },
    ['lifestyle', 'slip-on', 'comfort']),
  P('Grit Trainer', 'Sports Shoes', 'men', 14900, 11900,
    [{ name: 'Onyx', hex: '#0B0B0B' }, { name: 'Moss', hex: '#3B4A3A' }],
    { upper: 'Canvas and suede', sole: 'Flat rubber', weight: '312 g', drop: '8 mm', cushioning: 'Low' },
    ['training', 'crossfit', 'flat']),
  P('Aurora Trail W', 'Trail', 'women', 20900, null,
    [{ name: 'Ember', hex: '#FF5A1F' }, { name: 'Chalk', hex: '#E9E5DF' }],
    { upper: 'Reinforced mesh', sole: 'Multi-direction lugs', weight: '298 g', drop: '6 mm', cushioning: 'High' },
    ['trail', 'grip', 'women']),
];

async function run() {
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
  for (const p of PRODUCTS) {
    const s = p.name.toLowerCase().replace(/[^a-z0-9]+/g, '-');
    const exists = await Product.findOne({ slug: s });
    if (exists) continue;

    const brand = p.category === 'Running Shoes' ? brandDocs['RUNNER Pro'] : brandDocs['RUNNER'];
    const variants = [];
    for (const color of p.colors) {
      for (const size of SIZES) {
        const base = Number(size) - 38;
        const stock = p.gender === 'kids' ? 0 : Math.max(0, 6 - Math.abs(base - 3) + (base % 2));
        variants.push({
          color: color.name,
          size,
          stock: p.gender === 'kids' && Number(size) > 40 ? 0 : stock,
          sku: `${s.slice(0, 12).toUpperCase()}-${color.name.slice(0, 3).toUpperCase()}-${size}`,
        });
      }
    }

    await Product.create({
      name: p.name,
      slug: s,
      sku: `RN-${s.slice(0, 10).toUpperCase()}`,
      description: `${p.name} is built for ${p.tags.join(', ')}. ${p.specs.upper} upper on a ${p.specs.sole.toLowerCase()} sole, ${p.specs.weight} in a size 42, ${p.specs.drop} drop. Tested on the road and in the gym before it earned the RUNNER badge.`,
      shortDescription: `${p.specs.cushioning} cushioning, ${p.specs.weight}.`,
      brand: brand._id,
      category: categoryDocs[p.category]._id,
      gender: p.gender,
      price: p.price,
      discountPrice: p.discountPrice,
      images: [`/images/products/${s}.png`],
      model3d: { url: '', poster: `/images/products/${s}.png`, license: '' },
      colors: p.colors.map((c) => ({ ...c, image: `/images/products/${s}.png` })),
      sizes: SIZES,
      variants,
      specs: p.specs,
      tags: p.tags,
      featured: created < 4,
      newArrival: created < 6,
      soldCount: Math.floor(Math.random() * 40),
      rating: 0,
      numReviews: 0,
    });
    created += 1;
  }
  console.log(`Products created: ${created}`);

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
  const adminPassword = process.env.ADMIN_PASSWORD;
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

  // A few reviews so ratings are real numbers, not decoration.
  const someProducts = await Product.find({}).limit(6);
  for (const product of someProducts) {
    if (product.numReviews > 0) continue;
    const demo = await User.findOne({ email: demoEmail });
    if (!demo) break;
    const exists = await Review.findOne({ product: product._id, user: demo._id });
    if (exists) continue;
    await Review.create({
      product: product._id,
      user: demo._id,
      name: demo.name,
      rating: 4 + (product.name.length % 2),
      title: 'Comfortable out of the box',
      body: 'Wore them straight from the box for a 10k. No break-in, no blisters, and the grip holds on wet pavement.',
      verifiedPurchase: false,
      status: 'approved',
    });
    await Review.recalculate(product._id);
  }

  console.log('Seed complete.');
  await mongoose.disconnect();
}

run().catch(async (err) => {
  console.error('Seed failed:', err.message);
  await mongoose.disconnect();
  process.exit(1);
});
