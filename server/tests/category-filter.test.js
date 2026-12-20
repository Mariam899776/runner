import test from 'node:test';
import assert from 'node:assert/strict';
import mongoose from 'mongoose';

process.env.NODE_ENV = 'test';
delete process.env.MONGODB_URI;

const { resolveCategoryFilter } = await import('../utils/category-filter.js');
const { default: Category } = await import('../models/Category.js');

const realFindOne = Category.findOne;

function stubCategory(doc) {
  const calls = [];
  Category.findOne = (query) => {
    calls.push(query);
    return { select: () => ({ lean: async () => doc }) };
  };
  return calls;
}

test.after(() => { Category.findOne = realFindOne; });

test('category filters accept the existing Mongo id form without a slug lookup', async () => {
  const calls = stubCategory({ _id: new mongoose.Types.ObjectId() });
  const id = String(new mongoose.Types.ObjectId());

  const filter = await resolveCategoryFilter(id);

  assert.equal(String(filter._id), id);
  assert.equal(calls.length, 0, 'an id must not hit the categories collection');
});

test('category filters resolve a shop URL slug to its category id', async () => {
  const id = new mongoose.Types.ObjectId();
  const calls = stubCategory({ _id: id });

  const filter = await resolveCategoryFilter('trail');

  assert.deepEqual(calls, [{ slug: 'trail' }]);
  assert.equal(String(filter._id), String(id));
});

test('an unknown category slug matches nothing instead of throwing', async () => {
  stubCategory(null);

  const filter = await resolveCategoryFilter('no-such-collection');

  assert.ok(mongoose.isValidObjectId(filter._id), 'filter stays a valid id so the query does not fail');
});

test('an empty category adds no filter at all', async () => {
  const calls = stubCategory({ _id: new mongoose.Types.ObjectId() });

  assert.equal(await resolveCategoryFilter(''), null);
  assert.equal(await resolveCategoryFilter(undefined), null);
  assert.equal(calls.length, 0);
});
