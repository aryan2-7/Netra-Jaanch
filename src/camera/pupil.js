// How wide the pupil is compared to the iris, 0.3 = 30%. null if it can't be found.
// null is not a bad photo: a cataract can make the pupil white or grey, and then
// there is no dark circle to find.

const CROP = 1.5 // the photo is this many iris widths wide, see camera.js
const EDGE = 0.03 // look this far inside and outside the edge, in iris widths
const MIN_STEP = 6 // how much brighter the iris has to be than the pupil, 0-255
const MIN_WIDTH = 0.13
const LASHES = 0.05 // part of the eye that can be darker than the pupil

const ANGLES = 40
const WEAKEST = 8 // a reflection can hide this many angles, the edge has to be there in the rest
const TURNS = Array.from({ length: ANGLES }, (_, i) => (i / ANGLES) * 2 * Math.PI)
const COS = TURNS.map(Math.cos)
const SIN = TURNS.map(Math.sin)

export function pupilWidth(photo) {
  const n = Math.min(150, photo.width)
  const c = document.createElement('canvas')
  c.width = c.height = n
  const ctx = c.getContext('2d')
  ctx.imageSmoothingQuality = 'high'
  ctx.drawImage(photo, 0, 0, n, n)
  const px = ctx.getImageData(0, 0, n, n).data
  // only red: a brown iris is clearly brighter than the pupil in red, in grey they look alike
  const red = new Float32Array(n * n)
  for (let i = 0; i < red.length; i++) red[i] = px[i * 4]
  const pupil = findPupil(red, n)
  return pupil && pupil.width
}

// tries many circles near the middle and keeps the one with the clearest edge,
// dark inside and brighter outside. red is a square photo, n x n
export function findPupil(red, n) {
  const iris = n / CROP
  const at = (x, y) => red[Math.round(y) * n + Math.round(x)]
  const steps = new Float32Array(ANGLES)
  const inside = new Float32Array(ANGLES)
  const eye = darkToBright(red, n, iris * 0.42) // a bit less than the whole iris, to stay off the white
  let best = null
  // everything here is in hundredths of the iris width. a bit further up than down,
  // the photo is often centred too low when the upper lid covers part of the iris
  for (let dy = -22; dy <= 16; dy += 2) {
    for (let dx = -16; dx <= 16; dx += 2) {
      const x = n / 2 + (dx / 100) * iris
      const y = n / 2 + (dy / 100) * iris
      for (let width = 12; width <= 72; width += 2) {
        const r = width / 200
        const a = (r - EDGE) * iris
        const b = (r + EDGE) * iris
        for (let i = 0; i < ANGLES; i++) {
          inside[i] = at(x + a * COS[i], y + a * SIN[i])
          steps[i] = at(x + b * COS[i], y + b * SIN[i]) - inside[i]
        }
        steps.sort()
        const step = steps[WEAKEST]
        if (step < MIN_STEP || (best && step <= best.step)) continue
        // the pupil is the darkest part of the eye. without this, small gaps next to
        // a reflection or a white pupil look like tiny pupils
        inside.sort()
        const darker = eye.filter((v) => v < inside[ANGLES / 2]).length / eye.length
        if (darker > (r / 0.42) ** 2 + LASHES) continue
        best = { step, width: width / 100, x: x / n, y: y / n }
      }
    }
  }
  // real pupils don't get this narrow, it's a gap beside a reflection
  return best && best.width > MIN_WIDTH ? best : null
}

function darkToBright(red, n, radius) {
  const inCircle = (v, i) => Math.hypot((i % n) - n / 2, Math.floor(i / n) - n / 2) < radius
  return red.filter(inCircle).sort()
}
