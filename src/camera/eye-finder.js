// Finds one eye in a picture, no face needed. It is a small model of our own (5 MB).
// It only says where the eye is, it knows nothing about cataract.
import { ort } from './onnx.js'

const MODEL = new URL('./eye-finder.onnx', import.meta.url).href
const SIZE = 224
const MEAN = [0.485, 0.456, 0.406]
const STD = [0.229, 0.224, 0.225]
// the finder is most exact when the iris fills this part of what it sees
const BEST_FILL = 0.35

// two canvases: the graphics chip shrinks the picture into the first, and only that small
// one is copied to where javascript can read it. reading straight from the big one is slow
const small = document.createElement('canvas')
const readable = document.createElement('canvas')
small.width = small.height = readable.width = readable.height = SIZE
const ctx = small.getContext('2d')
const pixels = readable.getContext('2d', { willReadFrequently: true })
ctx.imageSmoothingQuality = 'medium'

let loading

export function loadFinder() {
  if (!loading) {
    loading = ort.InferenceSession.create(MODEL)
    loading.catch(() => { loading = null }) // so "try again" really tries again
  }
  return loading
}

const chance = (v) => 1 / (1 + Math.exp(-v))

// looks at a square part of the picture. x, y is its middle and half is half its width.
// gives back the iris (x, y and radius r, in pixels of the picture) and three chances, 0 to 1:
// eye: there is an eye, open: the iris is really visible, nose: the nose is on the right
export async function look(picture, { x, y, half }, mirror = false) {
  const session = await loadFinder()
  const zoom = SIZE / 2 / half
  ctx.setTransform(1, 0, 0, 1, 0, 0)
  ctx.fillRect(0, 0, SIZE, SIZE)
  ctx.setTransform(mirror ? -zoom : zoom, 0, 0, zoom, SIZE / 2 + (mirror ? x : -x) * zoom, SIZE / 2 - y * zoom)
  ctx.drawImage(picture, 0, 0)
  pixels.drawImage(small, 0, 0)
  const px = pixels.getImageData(0, 0, SIZE, SIZE).data

  const n = SIZE * SIZE
  const input = new Float32Array(3 * n)
  for (let i = 0; i < n; i++) {
    for (let c = 0; c < 3; c++) input[c * n + i] = (px[i * 4 + c] / 255 - MEAN[c]) / STD[c]
  }
  const out = await session.run({ [session.inputNames[0]]: new ort.Tensor('float32', input, [1, 3, SIZE, SIZE]) })
  const v = out[session.outputNames[0]].data
  const nose = chance(v[5])
  return {
    x: x + (mirror ? -v[0] : v[0]) * half,
    y: y + v[1] * half,
    r: Math.exp(v[2]) * 0.5 * half,
    eye: chance(v[3]),
    open: chance(v[4]),
    nose: mirror ? 1 - nose : nose,
  }
}

export const around = ({ x, y, r }) => ({ x, y, half: r / BEST_FILL })

// slower but more exact, for the photo we keep. looks six times, closer and further and
// mirrored, and takes the middle answer. spread is how much the answers differ: on
// something that only looks a bit like an eye the circle jumps around
export async function lookClosely(picture, first) {
  const { x, y, half } = around(first)
  const all = []
  for (const mirror of [false, true]) {
    for (const s of [0.85, 1, 1.2]) all.push(await look(picture, { x, y, half: half * s }, mirror))
  }
  const middle = (key) => {
    const v = all.map((a) => a[key]).sort((a, b) => a - b)
    return (v[2] + v[3]) / 2
  }
  const eye = Object.fromEntries(Object.keys(all[0]).map((key) => [key, middle(key)]))
  const differ = (key) => all.reduce((sum, a) => sum + Math.abs(a[key] - eye[key]), 0) / all.length / eye.r
  return { ...eye, spread: Math.max(differ('x'), differ('y'), differ('r')) }
}
