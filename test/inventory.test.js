'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const inventory = require('../lib/inventory');
const orders = require('../lib/orders');

test('check accepts qty 1 when sellable stock is 1', function () {
  const products = [{ id: 7, name: 'Rice', stock: 1, reserved: 0 }];
  assert.deepEqual(inventory.check(products, [{ id: 7, qty: 1 }]), { ok: true });
});

test('CURRENT BEHAVIOUR: check rejects qty 2 when sellable stock is 1', function () {
  const products = [{ id: 7, name: 'Rice', stock: 1, reserved: 0 }];
  assert.deepEqual(inventory.check(products, [{ id: 7, qty: 2 }]), {
    ok: false,
    msg: 'Rice is out of stock (1 sellable available)'
  });
});

test('CURRENT BEHAVIOUR: check accepts qty 0 when sellable stock is 1', function () {
  const products = [{ id: 7, name: 'Rice', stock: 1, reserved: 0 }];
  assert.deepEqual(inventory.check(products, [{ id: 7, qty: 0 }]), { ok: true });
});

test('check allows buying all stock left after reservations', function () {
  const products = [{ id: 7, name: 'Rice', stock: 4, reserved: 3 }];
  assert.deepEqual(inventory.check(products, [{ id: 7, qty: 1 }]), { ok: true });
});

test('cancelling a pending order restores stock and leaves reserved unchanged', function () {
  const product = { id: 7, sku: 'RICE-7', name: 'Rice', hsn: '1006', price: 40, stock: 4, reserved: 3 };
  const item = { id: 7, sku: 'RICE-7', name: 'Rice', hsn: '1006', price: 40, qty: 1 };
  const db = {
    products: [product],
    orders: [{ id: 1201, status: 'pending', paymentMode: 'cash', items: [item], total: 40 }]
  };
  const before = { stock: product.stock, reserved: product.reserved };

  inventory.reserve(db.products, [item]);
  const afterReserve = { stock: product.stock, reserved: product.reserved };
  const result = orders.cancel(db, 1201, 'Characterization test');
  const afterCancel = { stock: product.stock, reserved: product.reserved };

  assert.deepEqual(before, { stock: 4, reserved: 3 });
  assert.deepEqual(afterReserve, { stock: 3, reserved: 3 });
  assert.equal(result.ok, true);
  assert.equal(result.order.status, 'cancelled');
  assert.deepEqual(afterCancel, { stock: 4, reserved: 3 });
  const secondCancel = orders.cancel(db, 1201, 'Characterization test');
  assert.equal(secondCancel.ok, false);
  assert.deepEqual({ stock: product.stock, reserved: product.reserved }, { stock: 4, reserved: 3 });
});

test('accepts exactly the sellable quantity and restores cancelled stock once', function () {
  const product = { id: 7, sku: 'RICE-7', name: 'Rice', hsn: '1006', price: 40, stock: 4, reserved: 3 };
  const item = { id: 7, sku: 'RICE-7', name: 'Rice', hsn: '1006', price: 40, qty: 1 };
  const db = {
    products: [product],
    orders: [{ id: 1201, status: 'pending', paymentMode: 'cash', items: [item], total: 40 }]
  };

  const check = inventory.check(db.products, [item]);
  const duplicateLineCheck = inventory.check(db.products, [item, item]);
  const before = { stock: product.stock, reserved: product.reserved };
  inventory.reserve(db.products, [item]);
  const afterReserve = { stock: product.stock, reserved: product.reserved };
  const firstCancel = orders.cancel(db, 1201, 'Regression test');
  const afterCancel = { stock: product.stock, reserved: product.reserved };
  const secondCancel = orders.cancel(db, 1201, 'Regression test');
  const afterSecondCancel = { stock: product.stock, reserved: product.reserved };

  assert.deepEqual({
    check,
    duplicateLineCheck,
    before,
    afterReserve,
    firstCancelOk: firstCancel.ok,
    afterCancel,
    secondCancelOk: secondCancel.ok,
    afterSecondCancel
  }, {
    check: { ok: true },
    duplicateLineCheck: {
      ok: false,
      msg: 'Rice is out of stock (1 sellable available)'
    },
    before: { stock: 4, reserved: 3 },
    afterReserve: { stock: 3, reserved: 3 },
    firstCancelOk: true,
    afterCancel: { stock: 4, reserved: 3 },
    secondCancelOk: false,
    afterSecondCancel: { stock: 4, reserved: 3 }
  });
});
