import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { createApp } from '../src/app.js';

let server;
let baseUrl;

before(async () => {
  server = createApp().listen(0);
  await new Promise((resolve) => server.once('listening', resolve));
  baseUrl = `http://127.0.0.1:${server.address().port}`;
});

after(() => server.close());

test('GET /health says ok', async () => {
  const res = await fetch(`${baseUrl}/health`);
  assert.equal(res.status, 200);
  assert.equal((await res.json()).status, 'ok');
});

test('GET /api/products lists 4 products', async () => {
  const res = await fetch(`${baseUrl}/api/products`);
  assert.equal((await res.json()).length, 4);
});

test('POST /api/cart/total returns the total', async () => {
  const res = await fetch(`${baseUrl}/api/cart/total`, {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify({ items: [{ id: 'cap', quantity: 3 }] }),
  });
  assert.equal((await res.json()).total, 54);
});

test('POST /api/cart/total rejects bad input', async () => {
  const res = await fetch(`${baseUrl}/api/cart/total`, {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify({ items: [{ id: 'mug', quantity: 0 }] }),
  });
  assert.equal(res.status, 400);
});
