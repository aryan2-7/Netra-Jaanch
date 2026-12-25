// Turns logMAR sizes into pixels on this phone, at this person's distance.
const CARD = 'netra-px-per-mm'
const ARM = 'netra-arm-cm'
export const CARD_MM = 54 // short side of any bank card
export const USUAL = { pxPerMm: 6.2, cm: 60 } // most phones, and a guess for arm's length

const screenId = () => `${screen.width}x${devicePixelRatio}`
export function load() {
  try {
    const card = JSON.parse(localStorage.getItem(CARD))
    const cm = Number(localStorage.getItem(ARM))
    const matched = card?.screen === screenId() && card.pxPerMm > 0
    return { pxPerMm: matched ? card.pxPerMm : USUAL.pxPerMm, cm: cm > 0 ? cm : USUAL.cm, matched: matched && cm > 0 }
  } catch {
    return { ...USUAL, matched: false }
  }
}
export function save({ pxPerMm, cm }) {
  try {
    localStorage.setItem(CARD, JSON.stringify({ screen: screenId(), pxPerMm }))
    localStorage.setItem(ARM, String(cm))
  } catch {} // private browsing, it just uses the usual sizes
}

// each bar of the E is a whole number of screen dots, so small ones stay sharp.
// the size we calculate with is the one really drawn, not the one we wanted
export function drawable({ pxPerMm, cm }, dpr = devicePixelRatio) {
  const mm6 = cm * 10 * Math.tan((5 / 60) * (Math.PI / 180)) // 6/6 letter
  const out = []
  for (let i = 10; i >= 0; i--) {
    const bar = Math.round((mm6 * 10 ** (i / 10) * pxPerMm * dpr) / 5)
    if (bar < 2 || out.at(-1)?.bar === bar) continue
    out.push({ bar, px: (bar * 5) / dpr, size: Math.log10((bar * 5) / dpr / pxPerMm / mm6) })
  }
  return out
}

// letters have thin gaps, so they need a few more dots than the E
export function letterPx({ pxPerMm, cm }, size, add) {
  return cm * 10 * Math.tan((5 / 60) * (Math.PI / 180)) * 10 ** (size + add) * pxPerMm
}
export function letterSizes(screenNow, dpr = devicePixelRatio) {
  return Array.from({ length: 11 }, (_, i) => (10 - i) / 10).filter((size) => letterPx(screenNow, size, 0.13) * dpr >= 13).map((size) => ({ size }))
}
