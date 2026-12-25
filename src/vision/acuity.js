// Works out the smallest E a person can read, from all their answers together.
// Sizes are logMAR, the scale eye charts use: 0 is 6/6, 0.3 is 6/12, 1 is 6/60. Smaller is better.
// After every answer we update how likely each possible eyesight is, then show the most useful size next.

export const CUTOFF = 1.0 // 6/60. TEMPORARY until the doctor gives us an answer
export const BIGGEST = 1.0
export const RULES = { min: 8, max: 14, sd: 0.08, sure: 0.95 }

const GUESS = 0.25 // four directions
const SLIP = 0.03 // a wrong swipe now and then
const SPREAD = 0.05 // how fast an E goes from unreadable to easy
const WARM_UP = [1.0, 0.7, 0.4, 0.2] // big to small until the first miss
const GRID = Array.from({ length: 101 }, (_, i) => -0.4 + i * 0.02)

const chance = (size, sight) => GUESS + (1 - GUESS - SLIP) / (1 + Math.exp(-(size - sight) / SPREAD))
export const toSnellen = (v) => 6 * 10 ** v

// answers: [{ size, shown: 'up', given: 'left' | 'cannot-see' }]
export function estimate(answers) {
  let p = GRID.map(() => 1)
  for (const a of answers) {
    const ok = a.given === a.shown
    p = p.map((v, i) => v * (ok ? chance(a.size, GRID[i]) : 1 - chance(a.size, GRID[i])))
  }
  const sum = p.reduce((a, b) => a + b)
  p = p.map((v) => v / sum)
  const mean = p.reduce((s, v, i) => s + v * GRID[i], 0)
  const sd = Math.sqrt(p.reduce((s, v, i) => s + v * (GRID[i] - mean) ** 2, 0))
  const below = (x) => p.reduce((s, v, i) => s + (GRID[i] <= x + 1e-9 ? v : 0), 0)
  return { mean, sd, below }
}

// sizes: what this screen can draw, in logMAR
// gives { size } to show next, or { result } when this eye is finished
export function step(answers, sizes, rules = RULES, cutoff = CUTOFF) {
  const smallest = Math.min(...sizes)
  const near = (x) => sizes.reduce((a, b) => (Math.abs(b - x) < Math.abs(a - x) ? b : a))
  const { mean, sd, below } = estimate(answers)
  const n = answers.length
  const worse = 1 - below(BIGGEST)
  const best = below(smallest)
  const done =
    (n >= 3 && worse > rules.sure) ||
    (n >= rules.min && (sd < rules.sd || best > rules.sure)) ||
    n >= rules.max
  if (done) {
    return {
      result: {
        sight: Math.min(Math.max(mean, smallest), BIGGEST),
        sd,
        limit: worse > 0.5 ? 'worse' : best > 0.5 ? 'better' : null,
        pass: below(cutoff) > rules.sure,
      },
    }
  }
  const missed = answers.some((a) => a.given !== a.shown)
  if (!missed && n < WARM_UP.length) return { size: near(WARM_UP[n]) }
  return { size: near(Math.min(Math.max(mean, smallest), BIGGEST)) }
}
