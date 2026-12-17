import test from 'node:test';
import assert from 'node:assert/strict';

process.env.NODE_ENV = 'test';
delete process.env.MONGODB_URI;

const { default: app } = await import('../app.js');

const server = app.listen(0);
const base = `http://127.0.0.1:${server.address().port}`;

test.after(() => server.close());

test('health reports the database is not configured instead of crashing', async () => {
  const res = await fetch(`${base}/api/health`);
  assert.equal(res.status, 200);
  const body = await res.json();
  assert.equal(body.data.db, 'not_configured');
});

test('data routes answer 503 with a clear message while the database is unset', async () => {
  const res = await fetch(`${base}/api/products`);
  assert.equal(res.status, 503);
  const body = await res.json();
  assert.equal(body.code, 'db_not_configured');
});

test('an unconfigured API answers every route with the same clear 503', async () => {
  const res = await fetch(`${base}/api/nope`);
  assert.equal(res.status, 503);
  const body = await res.json();
  assert.equal(body.success, false);
  assert.equal(body.code, 'db_not_configured');
});

test('the admin surface is closed to anonymous callers', async () => {
  const res = await fetch(`${base}/api/admin/stats`);
  assert.equal(res.status, 503);
});
