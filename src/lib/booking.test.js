import test from 'node:test';
import assert from 'node:assert/strict';
import {
  addDays, calculateStayPrice, convertCurrencyFromUSD, createBookingReference, formatCurrency,
  formatStayDate, getBookingStatusLabel, getNightCount, toLocalISODate,
  validateStayDates
} from './booking.js';

test('local date formatting does not shift the calendar day', () => {
  assert.equal(toLocalISODate(new Date(2026, 11, 25)), '2026-12-25');
});

test('addDays crosses month and year boundaries', () => {
  assert.equal(addDays('2026-12-30', 5), '2027-01-04');
});

test('night count is exact and rejects invalid date ranges', () => {
  assert.equal(getNightCount('2027-01-12', '2027-01-17'), 5);
  assert.equal(getNightCount('2027-01-17', '2027-01-12'), 0);
  assert.equal(getNightCount('', '2027-01-12'), 0);
});

test('date validation rejects past, missing and reversed dates', () => {
  assert.match(validateStayDates('', '2027-01-17', '2027-01-01'), /both/);
  assert.match(validateStayDates('2026-12-31', '2027-01-02', '2027-01-01'), /past/);
  assert.match(validateStayDates('2027-01-12', '2027-01-12', '2027-01-01'), /at least one night/);
  assert.equal(validateStayDates('2027-01-12', '2027-01-17', '2027-01-01'), '');
});

test('price calculation never invents tax or fee amounts', () => {
  assert.deepEqual(calculateStayPrice(420, 5), { subtotal: 2100, total: 2100 });
  assert.deepEqual(calculateStayPrice(-10, 5), { subtotal: 0, total: 0 });
  assert.deepEqual(calculateStayPrice(420, 0), { subtotal: 0, total: 0 });
});

test('currency formatting supports Ugandan shillings', () => {
  assert.match(formatCurrency(120000, 'UGX'), /UGX|USh|120,000/);
  assert.match(formatCurrency(100, 'USD'), /100/);
});

test('stay dates and booking references are readable and stable', () => {
  assert.match(formatStayDate('2027-01-12'), /12/);
  assert.equal(createBookingReference(4, '12345678-90ab-cdef'), 'HZN-04-12345678');
});

test('trip statuses have explicit labels', () => {
  assert.equal(getBookingStatusLabel('confirmed'), 'Confirmed');
  assert.equal(getBookingStatusLabel('cancelled'), 'Cancelled');
  assert.equal(getBookingStatusLabel('unexpected'), 'Status pending');
});

test('USD estimates convert only when a valid rate is available', () => {
  assert.deepEqual(convertCurrencyFromUSD(100, 'UGX', { USD: 1, UGX: 3700 }), { amount: 370000, currency: 'UGX' });
  assert.deepEqual(convertCurrencyFromUSD(100, 'EUR', { USD: 1 }), { amount: 100, currency: 'USD' });
});
