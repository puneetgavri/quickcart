import { test } from 'node:test';
import assert from 'node:assert/strict';
import { calculateSubtotal, applyDiscount, calculateShipping, calculateTotal } from '../src/cart.js';

test('subtotal adds up price × quantity', () => {
  assert.equal(calculateSubtotal([{ id: 'mug', quantity: 2 }, { id: 'stickers', quantity: 1 }]), 29);
});

test('unknown products are rejected', () => {
  assert.throws(() => calculateSubtotal([{ id: 'spaceship', quantity: 1 }]), /Unknown product/);
});

test('WELCOME10 takes 10% off', () => {
  assert.equal(applyDiscount(100, 'WELCOME10'), 90);
});

test('discount codes are not case sensitive', () => {
  assert.equal(applyDiscount(100, 'shipit20'), 80);
});

test('shipping is free from $50', () => {
  assert.equal(calculateShipping(50), 0);
  assert.equal(calculateShipping(49.99), 5);
});

test('total = discounted subtotal + shipping', () => {
  assert.deepEqual(calculateTotal([{ id: 'tee', quantity: 1 }], 'WELCOME10'), {
    subtotal: 24,
    discounted: 21.6,
    shipping: 5,
    total: 26.6,
  });
});
