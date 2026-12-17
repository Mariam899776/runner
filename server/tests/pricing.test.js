import test from 'node:test';
import assert from 'node:assert/strict';
import { shippingFor, totalsFor, FREE_SHIPPING_OVER, STANDARD_SHIPPING, EXPRESS_SHIPPING } from '../services/pricing.js';

const item = (price, qty = 1) => ({ price, qty });

test('standard shipping is charged below the free threshold', () => {
  assert.equal(shippingFor(1000), STANDARD_SHIPPING);
});

test('standard shipping is free at and above the threshold', () => {
  assert.equal(shippingFor(FREE_SHIPPING_OVER), 0);
  assert.equal(shippingFor(FREE_SHIPPING_OVER + 5000), 0);
});

test('express shipping is always charged', () => {
  assert.equal(shippingFor(999999, 'express'), EXPRESS_SHIPPING);
});

test('totals add shipping after the discount', () => {
  const coupon = { amountFor: (subtotal) => Math.round(subtotal * 0.1) };
  const totals = totalsFor({ items: [item(10000, 2)], coupon, deliveryMethod: 'standard' });
  assert.deepEqual(totals, { subtotal: 20000, discount: 2000, shippingFee: 0, total: 18000 });
});

test('a discount can never make the total negative', () => {
  const coupon = { amountFor: () => 999999 };
  const totals = totalsFor({ items: [item(500)], coupon, deliveryMethod: 'express' });
  assert.equal(totals.total, 0);
});
