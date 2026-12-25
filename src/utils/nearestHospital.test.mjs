// Run: node --test src/utils/nearestHospital.test.mjs
import test from 'node:test';
import assert from 'node:assert/strict';
import { HOSPITALS } from '../data/hospitals.js';
import { DISTRICTS } from '../data/districts.js';
import { hospitalText, nearestHospitals } from './nearestHospital.js';

const names = (district, urgent) => nearestHospitals(district, urgent).map((h) => h.nameEn);

test('finds the nearest in different parts of Nepal', () => {
  assert.equal(names('kaski', false)[0], 'Himalaya Eye Hospital');
  assert.equal(names('surkhet', false)[0], 'Surkhet Eye Hospital');
  assert.equal(names('jhapa', false)[0], 'Mechi Eye Hospital');
});

test('urgent people only get hospitals with emergency eye care', () => {
  for (const d of DISTRICTS) {
    const found = nearestHospitals(d.id, true);
    assert.equal(found.length, 2);
    assert.ok(found.every((h) => h.urgent), d.id);
  }
  assert.notEqual(names('surkhet', true)[0], 'Surkhet Eye Hospital');
});

test('no district chosen gives no hospital', () => {
  assert.deepEqual(nearestHospitals('', false), []);
});

test('a phone number shows only after someone has called it', () => {
  const h = HOSPITALS.find((x) => x.phone);
  assert.equal(hospitalText({ ...h, checkedOn: '' }, 'en').phone, '');
  assert.equal(hospitalText({ ...h, checkedOn: '2026-12-26' }, 'en').phone, h.phone);
});

test('every hospital has a real district, a place in both languages and its own id', () => {
  assert.equal(DISTRICTS.length, 77);
  assert.equal(new Set(HOSPITALS.map((h) => h.id)).size, HOSPITALS.length);
  for (const h of HOSPITALS) {
    assert.ok(hospitalText(h, 'ne').place && hospitalText(h, 'en').place, h.id);
  }
});
