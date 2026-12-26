// Run: node --test src/utils/nearestHospital.test.mjs
import test from 'node:test';
import assert from 'node:assert/strict';
import { HOSPITALS } from '../data/hospitals.js';
import { DISTRICTS } from '../data/districts.js';
import { hospitalText, nearestHospitals } from './nearestHospital.js';

const at = (lat, lng) => ({ lat, lng });
const names = (here, urgent) => nearestHospitals(here, urgent).map((h) => h.nameEn);
const SURKHET = at(28.595, 81.626);

test('finds the nearest in different parts of Nepal', () => {
  assert.equal(names(at(28.222, 83.98), false)[0], 'Himalaya Eye Hospital');
  assert.equal(names(SURKHET, false)[0], 'Surkhet Eye Hospital');
  assert.equal(names(at(26.592, 88.065), false)[0], 'Mechi Eye Hospital');
});

test('uses the exact position, not the district: two places in Kathmandu get different hospitals', () => {
  assert.equal(names(at(27.7215, 85.362), false)[0], 'Tilganga Institute of Ophthalmology'); // Boudha
  assert.equal(names(at(27.6947, 85.2817), false)[0], 'Nepal Eye Hospital'); // Kalanki
});

test('someone standing at a hospital gets that hospital', () => {
  for (const h of HOSPITALS) assert.equal(names(h, false)[0], h.nameEn);
});

test('urgent people only get hospitals with emergency eye care', () => {
  for (const d of DISTRICTS) {
    const found = nearestHospitals(d, true);
    assert.equal(found.length, 2);
    assert.ok(found.every((h) => h.urgent), d.id);
  }
  assert.notEqual(names(SURKHET, true)[0], 'Surkhet Eye Hospital');
});

test('no position, or one far outside Nepal, gives no hospital', () => {
  assert.deepEqual(nearestHospitals(null, false), []);
  assert.deepEqual(names(at(51.5, -0.12), false), []);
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
