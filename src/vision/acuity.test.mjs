// node --test src/vision/acuity.test.mjs
import test from 'node:test'
import assert from 'node:assert/strict'
import { step } from './acuity.js'
import { drawable, USUAL } from './real-size.js'

const sizes = Array.from({ length: 11 }, (_, i) => i / 10)
let s = 7
const rnd = () => (s = (s * 1103515245 + 12345) & 0x7fffffff) / 0x7fffffff
function person(sight, all = sizes) {
  const a = []
  for (;;) {
    const r = step(a, all)
    if (r.result) return { ...r.result, n: a.length }
    const p = sight === null ? 0.25 : 0.25 + 0.71 / (1 + Math.exp(-(r.size - sight) / 0.07))
    a.push({ size: r.size, shown: 'up', given: rnd() < p ? 'up' : 'down' })
  }
}
const many = (sight, n = 300) => Array.from({ length: n }, () => person(sight))

test('starts big and gets smaller while the answers are right', () => {
  const a = []
  const seen = []
  for (let i = 0; i < 4; i++) { const { size } = step(a, sizes); seen.push(size); a.push({ size, shown: 'up', given: 'up' }) }
  assert.deepEqual(seen, [1, 0.7, 0.4, 0.2])
})
test('a miss brings a bigger E next', () => {
  const a = [1, 0.7, 0.4].map((size) => ({ size, shown: 'up', given: size > 0.5 ? 'up' : 'cannot-see' }))
  assert.ok(step(a, sizes).size > 0.4)
})
test('about one chart line from the true sight', () => {
  for (const t of [0.1, 0.3, 0.5, 0.8]) {
    const e = Math.sqrt(many(t).reduce((x, r) => x + (r.sight - t) ** 2, 0) / 300)
    assert.ok(e < 0.12, `${t}: ${e}`)
  }
})
test('never more than 14 answers, and unfinished gives no result', () => {
  assert.ok([...many(0.3), ...many(null)].every((r) => r.n <= 14))
  assert.equal(step([], sizes).result, undefined)
})
test('guessing, or not seeing the biggest E, does not pass', () => {
  assert.ok(many(null, 1000).filter((r) => r.pass).length < 25)
  const none = []
  while (!step(none, sizes).result) none.push({ size: step(none, sizes).size, shown: 'up', given: 'cannot-see' })
  const { result } = step(none, sizes)
  assert.equal(result.pass, false)
  assert.equal(result.limit, 'worse')
  assert.ok(none.length <= 4)
})
test('real sizes: 6/60 is 8.7 mm at 60 cm, bars are whole dots', () => {
  for (const dpr of [2, 2.75, 3]) {
    const d = drawable(USUAL, dpr)
    assert.ok(Math.abs(d[0].px / USUAL.pxPerMm - 8.73) < 0.2)
    assert.ok(d.at(-1).size < 0.06, 'reaches 6/6')
    assert.ok(d.every((x) => Math.abs((x.px * dpr) / 5 - x.bar) < 1e-9 && x.bar >= 2))
  }
})
test('letters are corrected in size and stay readable on normal phones', async () => {
  const { LETTERS } = await import('./letters.js')
  const { letterPx, letterSizes } = await import('./real-size.js')
  assert.equal(Object.keys(LETTERS).length, 9)
  for (const l of Object.values(LETTERS)) assert.ok(l.add > 0.03 && l.add < 0.23)
  assert.ok(Math.abs(letterPx(USUAL, 1, 0.13) / USUAL.pxPerMm - 8.73 * 1.35) < 0.05)
  for (const dpr of [2, 3]) assert.equal(letterSizes(USUAL, dpr).at(-1).size, 0)
})
