/**
 * Turning E rules: sizes, how many to show, and pass or refer.
 * No screen code here, so the rules can be tested alone.
 */

// Height of the E at 40 cm. A 6/6 letter covers 5 arcminutes, which is
// 0.582 mm at 40 cm. 6/18 is 3 times that and 6/60 is 10 times.
// Biggest first: this is the order people see them.
export const LEVELS = [
  { name: '6/60', heightMm: 5.82 },  // big E
  { name: '6/18', heightMm: 1.75 },  // small E
];

export const DIRECTIONS = ['up', 'right', 'down', 'left'];  // the four ways the E can face

// Someone only guessing gets 4 or more out of 5 about 2 times in 100.
export const SHOWN_PER_LEVEL = 5;  // show 5 Es at each size
export const NEEDED_TO_PASS = 4;  // 4 or more must be right

// TEMPORARY until the doctor gives us an answer.
// Moves to src/result.js once Shresh agrees.
export const VISION_CUTOFF = '6/60';  // the size a person must read to pass

export const BELOW_ALL_LEVELS = 'worse than 6/60';  // used when they fail the big E

// Picks one direction by chance.
export function randomDirection() {
  return DIRECTIONS[Math.floor(Math.random() * DIRECTIONS.length)];  // random item from the list
}

// Counts the right answers.
function countCorrect(answers) {
  return answers.filter((a) => a.given === a.shown).length;  // right = the answer matches the E shown
}

/**
 * Which size to show next, or null when this eye is finished.
 * answers: [{ level: '6/60', shown: 'up', given: 'left' | 'cannot-see' }]
 */
export function nextLevel(answers) {
  for (const level of LEVELS) {  // check 6/60 first, then 6/18
    const atLevel = answers.filter((a) => a.level === level.name);  // answers given at this size
    if (atLevel.length < SHOWN_PER_LEVEL) return level;  // fewer than 5: keep showing this size
    // Failed this size, so a smaller one would only tire the person.
    if (countCorrect(atLevel) < NEEDED_TO_PASS) return null;  // fewer than 4 right: stop
  }
  return null;  // both sizes are done: stop
}

/**
 * The team result format: { smallest: '6/18', pass: true }.
 * An unfinished test is null, so it can never look like a pass.
 */
export function getVisionResult(answers, cutoff = VISION_CUTOFF) {
  if (nextLevel(answers) !== null) return null;  // not finished: no result

  const passed = LEVELS.filter(  // keep only the sizes they passed
    (level) =>
      countCorrect(answers.filter((a) => a.level === level.name)) >= NEEDED_TO_PASS
  );
  const smallest = passed.at(-1)?.name ?? BELOW_ALL_LEVELS;  // last one passed = smallest
  return { smallest, pass: passed.some((level) => level.name === cutoff) };  // pass = they passed the cut-off size
}
