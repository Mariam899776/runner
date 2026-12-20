import mongoose from 'mongoose';
import Category from '../models/Category.js';

/**
 * Turns the `category` value a shop URL carries into a Mongo filter.
 *
 * The shop links to /shop?category=<slug> ("trail", "running-shoes"), while the admin
 * filter panel sends the category's Mongo id. Both have to work: an id is used as-is,
 * a slug is looked up, and an unknown value returns a filter that matches nothing so
 * the caller answers with an empty page instead of a 400.
 */
export async function resolveCategoryFilter(value) {
  const raw = String(value ?? '').trim();
  if (!raw) return null;

  if (mongoose.isValidObjectId(raw)) return { _id: new mongoose.Types.ObjectId(raw) };

  const category = await Category.findOne({ slug: raw.toLowerCase() }).select('_id').lean();
  // No such category: a well-formed id that cannot exist keeps the query valid.
  return { _id: category?._id ?? new mongoose.Types.ObjectId() };
}
