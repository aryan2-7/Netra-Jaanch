import { FaceLandmarker } from './mediapipe/vision_bundle.mjs'
import { shrink } from './shrink.js'

// relative to this file, so it works from whichever page uses it. written out in full,
// because the app build only copies files it can see named like this
const MEDIAPIPE = {
  wasmLoaderPath: new URL('./mediapipe/vision_wasm_internal.js', import.meta.url).href,
  wasmBinaryPath: new URL('./mediapipe/vision_wasm_internal.wasm', import.meta.url).href,
}
const FACE_MODEL = new URL('./mediapipe/face_landmarker.task', import.meta.url).href

// mediapipe point numbers. right/left is the person's own right/left
const EYES = {
  right: { iris: 468, sides: [469, 471], corners: [33, 133], lids: [159, 145] },
  left: { iris: 473, sides: [474, 476], corners: [362, 263], lids: [386, 374] },
}
const CHEEKS = [234, 454]
const NOSE = 1

// same crop as the training photos, dont change one without the other
const CROP = 1.5

let finder
let loading
let stream
let asked = 0 // goes up every time the camera is asked for or stopped
const frame = document.createElement('canvas')
const small = document.createElement('canvas')
const grey = document.createElement('canvas')

export function loadFinder() {
  if (!loading) {
    loading = makeFinder()
    loading.catch(() => { loading = null }) // so "try again" really tries again
  }
  return loading
}

async function makeFinder() {
  const options = (delegate) => ({
    baseOptions: { modelAssetPath: FACE_MODEL, delegate },
    runningMode: 'VIDEO',
    numFaces: 1,
  })
  try {
    finder = await FaceLandmarker.createFromOptions(MEDIAPIPE, options('GPU'))
  } catch (e) {
    console.warn('no gpu, using cpu', e)
    finder = await FaceLandmarker.createFromOptions(MEDIAPIPE, options('CPU'))
  }
}

export async function startCamera(video) {
  if (stream && stream.getVideoTracks()[0].readyState === 'live') return
  const mine = ++asked
  // ask for 4k, the eye is a tiny part of the picture. phone gives whatever it has
  const got = await navigator.mediaDevices.getUserMedia({
    audio: false,
    video: { facingMode: 'environment', width: { ideal: 3840 }, height: { ideal: 2160 } },
  })
  // they left while the phone was still asking to allow the camera, dont leave it on
  if (mine !== asked) return got.getTracks().forEach((t) => t.stop())
  stream = got
  video.srcObject = stream
  await video.play()
}

export function stopCamera() {
  asked++
  if (stream) stream.getTracks().forEach((t) => t.stop())
  stream = null
}

// finds the eye in the current video frame and cuts it out. null if there is no face
export function findEye(video, side) {
  const w = video.videoWidth
  const h = video.videoHeight
  if (!w || !h) return null
  if (frame.width !== w || frame.height !== h) {
    frame.width = w
    frame.height = h
    const s = Math.min(1, 720 / Math.min(w, h))
    small.width = Math.round(w * s)
    small.height = Math.round(h * s)
  }
  // copy the frame first so the points and the crop are from the same moment
  frame.getContext('2d').drawImage(video, 0, 0)
  small.getContext('2d').drawImage(frame, 0, 0, small.width, small.height)

  const face = finder.detectForVideo(small, performance.now()).faceLandmarks[0]
  if (!face) return null

  const p = (i) => ({ x: face[i].x * w, y: face[i].y * h })
  const dist = (a, b) => Math.hypot(a.x - b.x, a.y - b.y)
  // how far along the line a->b the point is, 0.5 = middle
  const along = (pt, a, b) =>
    ((pt.x - a.x) * (b.x - a.x) + (pt.y - a.y) * (b.y - a.y)) / dist(a, b) ** 2

  const irisWidth = (e) => dist(p(e.sides[0]), p(e.sides[1]))
  const eye = EYES[side]
  const centre = p(eye.iris)
  // both irises are the same size in real life, so the average is steadier
  const iris = (irisWidth(EYES.right) + irisWidth(EYES.left)) / 2
  const [cheekA, cheekB] = CHEEKS.map(p)

  const size = Math.round(Math.min(iris * CROP, w, h))
  const left = Math.round(Math.max(0, Math.min(w - size, centre.x - size / 2)))
  const top = Math.round(Math.max(0, Math.min(h - size, centre.y - size / 2)))
  const photo = document.createElement('canvas')
  photo.width = photo.height = size
  photo.getContext('2d').drawImage(frame, left, top, size, size, 0, 0, size, size)

  return {
    photo,
    size,
    iris,
    centre,
    faceCentre: { x: (cheekA.x + cheekB.x) / 2, y: (cheekA.y + cheekB.y) / 2 },
    faceWidth: dist(cheekA, cheekB),
    open: dist(p(eye.lids[0]), p(eye.lids[1])) / iris,
    gaze: along(centre, p(eye.corners[0]), p(eye.corners[1])),
    turn: along(p(NOSE), cheekA, cheekB),
    ...photoStats(photo),
  }
}

// the model was trained on 224x224, so this is exactly what it will see.
// photo is a square canvas. dont use drawImage to shrink it, see shrink.js
export function forModel(photo) {
  const c = document.createElement('canvas')
  c.width = c.height = 224
  const full = photo.getContext('2d').getImageData(0, 0, photo.width, photo.height)
  c.getContext('2d').putImageData(shrink(full, 224), 0, 0)
  return c
}

// light: average brightness 0-255
// contrast: how far apart the dark and bright parts are, low = pupil and iris look the same
// glare: part of the photo that is burnt out white
// sharp: how strong the edges are compared to the overall contrast
export function photoStats(photo) {
  // dont stretch small photos, that makes them look blurry when they are just small
  const n = Math.min(112, photo.width)
  if (grey.width !== n) grey.width = grey.height = n
  const ctx = grey.getContext('2d', { willReadFrequently: true })
  ctx.drawImage(photo, 0, 0, n, n)
  const px = ctx.getImageData(0, 0, n, n).data
  const g = new Float32Array(n * n)
  let sum = 0
  let white = 0
  for (let i = 0; i < g.length; i++) {
    g[i] = 0.299 * px[i * 4] + 0.587 * px[i * 4 + 1] + 0.114 * px[i * 4 + 2]
    sum += g[i]
    if (g[i] > 248) white++
  }
  const light = sum / g.length

  let contrast = 0
  for (const v of g) contrast += (v - light) ** 2
  contrast = Math.sqrt(contrast / g.length)

  let edges = 0
  for (let y = 1; y < n - 1; y++) {
    for (let x = 1; x < n - 1; x++) {
      const i = y * n + x
      edges += (4 * g[i] - g[i - 1] - g[i + 1] - g[i - n] - g[i + n]) ** 2
    }
  }
  edges /= (n - 2) ** 2

  return { light, contrast, glare: white / g.length, sharp: (100 * edges) / (contrast ** 2 + 1) }
}
