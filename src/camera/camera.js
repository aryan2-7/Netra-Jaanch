import { look, lookClosely, around } from './eye-finder.js'
import { shrink } from './shrink.js'

export { loadFinder } from './eye-finder.js'

// same crop as the training photos, dont change one without the other
const CROP = 1.5
// how much we zoom in. most phones can't focus closer than 15-25 cm, so the eye has to get
// big by zooming, not by going closer
const ZOOM = 2.4
// more than this can jump to the far-away lens, and that one can't focus on something near
const CAMERA_ZOOM = 2
// enough for a sharp 224 crop, bigger only makes slow phones slower
const MAX_FRAME = 1200

let stream
let asked = 0 // goes up every time the camera is asked for or stopped
let mirrored = false // only what people see. the photo itself is never mirrored
let last = null // where the iris was in the previous frame
const frame = document.createElement('canvas')
const grey = document.createElement('canvas')

// a finger is the main way to point on phones and tablets, a mouse or touchpad on laptops
const isPhone = () => matchMedia('(pointer: coarse)').matches

// front: the camera on the screen side. a laptop only has that one
export async function startCamera(video, front = false) {
  if (stream && stream.getVideoTracks()[0].readyState === 'live') return
  const mine = ++asked
  const facingMode = isPhone() && !front ? 'environment' : 'user'
  // ask for 4k, we only use the middle. phone gives whatever it has
  const got = await navigator.mediaDevices.getUserMedia({
    audio: false,
    video: { facingMode, width: { ideal: 3840 }, height: { ideal: 2160 } },
  })
  // they left while the phone was still asking to allow the camera, dont leave it on
  if (mine !== asked) return got.getTracks().forEach((t) => t.stop())
  stream = got
  last = null
  // ask the camera which one it is, a phone with only one camera ignores what we wanted
  const facing = stream.getVideoTracks()[0].getSettings().facingMode || facingMode
  mirrored = !isPhone() || facing !== 'environment'
  zoomVideo(video, ZOOM)
  video.srcObject = stream
  await video.play()
  const done = await zoomCamera(stream.getVideoTracks()[0], video)
  // what the camera could not zoom, we do ourselves by using only the middle of the video
  zoomVideo(video, ZOOM / done)
}

function zoomVideo(video, zoom) {
  video.style.transform = `${mirrored ? 'scaleX(-1) ' : ''}scale(${zoom})`
}

// is there another camera to flip to? only right after startCamera, before people allow the
// camera the phone does not tell how many it has
export async function canFlip() {
  if (!isPhone()) return false
  const all = await navigator.mediaDevices.enumerateDevices().catch(() => [])
  return all.filter((d) => d.kind === 'videoinput').length > 1
}

// real camera zoom keeps more detail than cutting out the middle. a 4k video has enough
// detail already, and not every phone lets a web page zoom
async function zoomCamera(track, video) {
  const range = track.getCapabilities?.().zoom
  if (!range?.max || Math.min(video.videoWidth, video.videoHeight) >= 1800) return 1
  const before = track.getSettings().zoom || Math.max(1, range.min)
  const want = Math.min(range.max, before * CAMERA_ZOOM)
  try {
    await track.applyConstraints({ advanced: [{ zoom: want }] })
    // some phones say the new zoom a bit later, and some never say it. then trust it worked,
    // or we would zoom twice
    const now = () => track.getSettings().zoom || want
    for (let i = 0; i < 10 && now() < want * 0.95; i++) await new Promise((done) => setTimeout(done, 50))
    return Math.max(1, now() / before)
  } catch (e) {
    console.warn('no camera zoom', e)
    return 1
  }
}

export function stopCamera() {
  asked++
  if (stream) stream.getTracks().forEach((t) => t.stop())
  stream = null
}

// the part of the video people can see, in video pixels. it is cropped to fill the box and
// zoomed in. side is the shorter side, everything is measured against that. mirrored: people
// see it flipped, but x is still counted in the real video
export function visiblePart(video, box) {
  const zoom = Number(/scale\((.+)\)/.exec(video.style.transform)?.[1]) || 1
  const scale = Math.max(box.clientWidth / video.videoWidth, box.clientHeight / video.videoHeight) * zoom
  const w = box.clientWidth / scale
  const h = box.clientHeight / scale
  return { scale, w, h, x: (video.videoWidth - w) / 2, y: (video.videoHeight - h) / 2, side: Math.min(w, h), mirrored }
}

// finds the eye in the current video frame and cuts it out. null if there is no eye
export async function findEye(video, view) {
  if (!video.videoWidth || !view.side) return null
  // only the middle square, and copied first so the circle and the crop are from the same moment
  const n = Math.round(Math.min(MAX_FRAME, view.side))
  if (frame.width !== n) {
    frame.width = frame.height = n
    last = null
  }
  const left = view.x + (view.w - view.side) / 2
  const top = view.y + (view.h - view.side) / 2
  frame.getContext('2d').drawImage(video, left, top, view.side, view.side, 0, 0, n, n)

  // look around where it was. if it is not there any more, look everywhere
  const everywhere = { x: n / 2, y: n / 2, half: n / 2 }
  let found = await look(frame, last ? around(last) : everywhere)
  if (last && found.eye < 0.5) found = await look(frame, everywhere)
  last = found.eye > 0.5 && found.open > 0.5 ? steady(found, last) : null
  if (found.eye < 0.5) return null

  const px = view.side / n // video pixels in one frame pixel
  const at = last || found
  const photo = cutOut(frame, found)
  return {
    photo,
    size: photo.width,
    iris: at.r * 2 * px,
    centre: { x: left + at.x * px, y: top + at.y * px },
    open: found.open,
    nose: found.nose,
    ...photoStats(photo),
    found,
  }
}

// the circle wobbles a bit from frame to frame even when nothing moves, so average it with
// the one before. not when it jumped, then the eye really moved
function steady(now, before) {
  if (!before || Math.hypot(now.x - before.x, now.y - before.y) > now.r * 0.3) return now
  const mix = (key) => (now[key] + before[key]) / 2
  return { x: mix('x'), y: mix('y'), r: mix('r') }
}

// a copy of the frame findEye just looked at
export function copyFrame(to) {
  to.width = to.height = frame.width
  to.getContext('2d').drawImage(frame, 0, 0)
  return to
}

// looks at the frame we keep once more, slowly, and cuts the photo out again
export async function finalPhoto(picture, eye) {
  const found = await lookClosely(picture, eye.found)
  const photo = cutOut(picture, found)
  return { ...eye, photo, size: photo.width, open: found.open, spread: found.spread }
}

function cutOut(picture, { x, y, r }) {
  const n = picture.width
  const size = Math.max(1, Math.round(Math.min(r * 2 * CROP, n)))
  const inside = (v) => Math.round(Math.max(0, Math.min(n - size, v - size / 2)))
  const photo = document.createElement('canvas')
  photo.width = photo.height = size
  photo.getContext('2d').drawImage(picture, inside(x), inside(y), size, size, 0, 0, size, size)
  return photo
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
