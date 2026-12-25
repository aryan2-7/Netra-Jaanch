import test from 'node:test';
import assert from 'node:assert/strict';
import { toNepaliDate } from './nepaliDate.js';
import { formatDate } from '../i18n.js';

const bs = (y, m, d) => { const n = toNepaliDate(new Date(y, m - 1, d, 12)); return n && [n.year, n.month, n.day].join('-'); };

test('known dates', () => {
  assert.equal(bs(2026, 4, 14), '2083-1-1'); // new year
  assert.equal(bs(2026, 7, 17), '2083-4-1'); // fiscal year 2083/84 starts
  assert.equal(bs(2026, 12, 25), '2083-9-10');
  assert.equal(bs(2026, 12, 27), '2083-9-12');
});

test('every day follows the one before it, from 2082 to 2090', () => {
  let before = toNepaliDate(new Date(2025, 3, 14, 12)), days = 1;
  for (; ; days += 1) {
    const now = toNepaliDate(new Date(2025, 3, 14 + days, 12));
    if (!now) break;
    const next = now.day === before.day + 1 && now.month === before.month && now.year === before.year;
    const newMonth = now.day === 1 && before.day >= 29 && (now.year * 12 + now.month) - (before.year * 12 + before.month) === 1;
    assert.ok(next || newMonth, JSON.stringify([before, now]));
    before = now;
  }
  assert.deepEqual(before, { year: 2090, month: 12, day: 30 });
  assert.equal(days, 365 * 9 + 2);
});

test('just after midnight and just before midnight are the same day', () => {
  assert.deepEqual(toNepaliDate(new Date(2026, 11, 25, 0, 1)), toNepaliDate(new Date(2026, 11, 25, 23, 59)));
});

test('text on the slip', () => {
  assert.equal(formatDate(new Date(2026, 11, 25, 12), 'ne'), '२०८३ पुस १०');
  assert.equal(formatDate(new Date(2026, 11, 25, 12), 'en'), '10 Poush 2083 BS');
  assert.equal(formatDate(new Date(2020, 0, 5, 12), 'ne'), 'इ.सं. २०२०-०१-०५'); // phone clock is wrong
});
