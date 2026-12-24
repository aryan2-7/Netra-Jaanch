import { loadFinder, startCamera, stopCamera, findEye, forModel } from './camera.js'
import { loadModel, scorePhoto } from './eye-model.js'
import { pupilWidth } from './pupil.js'

const $ = (id) => document.getElementById(id)
const video = $('video')
const overlay = $('overlay')
const debug = new URLSearchParams(location.search).has('debug')

const HOLD = 800 // ms everything has to stay ok
const MIN_SHOTS = 5
const FAR_SECONDS = 5 // time for the pupil to open
const FAR_SECONDS_AGAIN = 8 // the second time they may need to move out of the light too
// about 5% of the clear eyes in the training photos are under this
const SMALL_PUPIL = 0.2
const GIVE_UP = 20000 // ms to get a second photo before we carry on with the first

const text = {}
for (const l of ['ne', 'en']) {
  const file = await fetch(new URL(`../text/${l}.json`, import.meta.url))
  text[l] = (await file.json()).camera
}

let lang = localStorage.lang || 'ne'
let side = 'right'
let photos = {}
let running = false

let best, shots, okSince, badFrames
let last // previous reading, to see if the phone is moving
let lastTime
let turn = 0 // goes up every time we start over, so an old countdown knows to stop
let firstTry = null // the photo with a small pupil, while we try for a better one
let retried = {}
let giveUpAt
let told, toldAt

function t(key) {
  return text[lang][key]
}

function setLang(l) {
  lang = localStorage.lang = l
  document.documentElement.lang = l
  for (const el of document.querySelectorAll('[data-t]')) el.textContent = t(el.dataset.t)
  $('lang').textContent = t('otherLang')
}

function show(id) {
  for (const s of document.querySelectorAll('section')) s.hidden = s.id !== id
}

// ---------- taking the photo

async function takePhoto(which) {
  side = which
  best = null
  last = null
  resetHold()
  told = null
  const mine = ++turn
  $('farWhich').textContent = t(side)
  $('farTell').textContent = t(firstTry ? 'smallPupil' : 'lookFar')
  $('count').textContent = '…'
  $('far').hidden = false
  $('which').textContent = t(side)
  tell('loading')
  showChecks({})
  show('camera')
  clearOverlay()

  if (!navigator.mediaDevices) return fail('notHttps')
  try {
    await Promise.all([startCamera(video), loadFinder()])
  } catch (e) {
    console.error(e)
    if (mine !== turn) return
    if (e.name === 'NotAllowedError') return fail('blocked')
    if (e.name === 'NotFoundError') return fail('noCamera')
    return fail('other')
  }
  // only now, so the "allow camera" question does not eat the countdown
  for (let s = firstTry ? FAR_SECONDS_AGAIN : FAR_SECONDS; s > 0; s--) {
    if (mine !== turn) return
    $('count').textContent = lang === 'ne' ? '०१२३४५६७८९'[s] : s // not every phone browser has Nepali numbers
    await new Promise((done) => setTimeout(done, 1000))
  }
  if (mine !== turn) return
  $('far').hidden = true
  giveUpAt = performance.now() + GIVE_UP
  if (!running) {
    running = true
    requestAnimationFrame(tick)
  }
}

function fail(why) {
  running = false
  stopCamera()
  $('why').textContent = t(why)
  show('problem')
}

function resetHold() {
  best = null
  shots = 0
  okSince = 0
  badFrames = 0
}

function tick() {
  if (!running) return
  requestAnimationFrame(tick)
  if (video.currentTime === lastTime) return
  lastTime = video.currentTime

  const now = performance.now()
  const eye = findEye(video, side)
  const view = visiblePart()
  const { checks, say } = judge(eye, view, speed(eye, now))
  last = eye && { centre: eye.centre, now }
  const allOk = say === 'hold'

  if (allOk) {
    if (!okSince) okSince = now
    shots++
    if (!best || eye.sharp > best.sharp) best = eye
  } else if (++badFrames > 3) {
    // a few bad frames per photo is fine, more than that means start over
    resetHold()
  }

  tell(say)
  showChecks(checks)
  const progress = okSince ? Math.min(1, (now - okSince) / HOLD) : 0
  draw(eye, view, progress)
  if (debug) showNumbers(eye, view)

  if (progress === 1 && shots >= MIN_SHOTS) {
    running = false
    checkPupil()
  } else if (firstTry && !okSince && now > giveUpAt) {
    // softer light can be too dark for the light check, dont leave them stuck here
    running = false
    best = firstTry
    confirmPhoto()
  }
}

// how fast the eye moves on screen, in iris widths per second
function speed(eye, now) {
  if (!eye || !last) return Infinity
  const d = Math.hypot(eye.centre.x - last.centre.x, eye.centre.y - last.centre.y)
  return (d / eye.iris / (now - last.now)) * 1000
}

// the video is cropped to fill the screen, this is the part people can see (in video pixels)
function visiblePart() {
  const box = $('view').getBoundingClientRect()
  const scale = Math.max(box.width / video.videoWidth, box.height / video.videoHeight)
  const w = box.width / scale
  const h = box.height / scale
  return {
    scale, w, h,
    x: (video.videoWidth - w) / 2,
    y: (video.videoHeight - h) / 2,
    // smallest eye photo we accept. 200px is what we want but on a 1080p
    // camera the face would not fit on the screen any more
    need: Math.max(80, Math.min(200, w * 0.09)),
  }
}

// light and sharp limits come from running photoStats on the training photos:
// about 97% of them are above 4 for sharp, slightly blurred copies mostly are not.
// 70 and 32 keep about 95%, and refuse the dark phone photos where the pupil was hard to see
function judge(eye, view, moving) {
  const checks = { centred: false, lit: false, open: false, sharp: false }
  if (!eye) return { checks, say: 'noFace' }

  const offX = Math.abs(eye.faceCentre.x - view.x - view.w / 2) / view.w
  const offY = Math.abs(eye.faceCentre.y - view.y - view.h / 2) / view.h

  let where = null
  if (eye.size < view.need) where = 'closer'
  else if (eye.faceWidth > view.w * 0.97) where = 'back'
  else if (offX > 0.12 || offY > 0.15) where = 'centre'
  else if (Math.abs(eye.turn - 0.5) > 0.15 || Math.abs(eye.gaze - 0.5) > 0.15) where = 'straight'

  let light = null
  if (eye.light < 70 || eye.contrast < 32) light = 'dark'
  else if (eye.light > 200 || eye.glare > 0.08) light = 'bright'

  checks.centred = !where
  checks.lit = !light
  checks.open = eye.open > 0.6
  checks.sharp = eye.sharp > 4 && moving < 2

  let say = 'hold'
  if (where) say = where
  else if (light) say = light
  else if (!checks.open) say = 'wider'
  else if (!checks.sharp) say = 'still'
  return { checks, say }
}

// ---------- drawing

// dont change the words too fast, nobody can read that
function tell(key) {
  const now = performance.now()
  if (key === told || (told && told !== 'loading' && now - toldAt < 500)) return
  told = key
  toldAt = now
  $('tell').textContent = t(key)
}

function showChecks(checks) {
  for (const li of $('checks').children) li.classList.toggle('ok', !!checks[li.dataset.check])
}

function clearOverlay() {
  overlay.getContext('2d').clearRect(0, 0, overlay.width, overlay.height)
}

function draw(eye, view, progress) {
  const w = overlay.clientWidth
  const h = overlay.clientHeight
  const dpr = window.devicePixelRatio || 1
  if (overlay.width !== Math.round(w * dpr) || overlay.height !== Math.round(h * dpr)) {
    overlay.width = Math.round(w * dpr)
    overlay.height = Math.round(h * dpr)
  }
  const c = overlay.getContext('2d')
  c.setTransform(dpr, 0, 0, dpr, 0, 0)
  c.clearRect(0, 0, w, h)

  // face outline
  const ry = Math.min(h * 0.46, w * 0.39 * 1.35)
  const rx = ry / 1.35
  c.fillStyle = 'rgba(12, 42, 58, 0.55)'
  c.beginPath()
  c.rect(0, 0, w, h)
  c.ellipse(w / 2, h / 2, rx, ry, 0, 0, Math.PI * 2)
  c.fill('evenodd')
  c.lineWidth = 3
  c.strokeStyle = '#fff'
  c.beginPath()
  c.ellipse(w / 2, h / 2, rx, ry, 0, 0, Math.PI * 2)
  c.stroke()
  if (progress) {
    c.lineWidth = 7
    c.strokeStyle = '#3fbfc9'
    c.beginPath()
    c.ellipse(w / 2, h / 2, rx, ry, 0, -Math.PI / 2, -Math.PI / 2 + progress * Math.PI * 2)
    c.stroke()
  }

  // ring on the eye we are looking at
  if (eye) {
    c.lineWidth = 3
    c.strokeStyle = progress ? '#3fbfc9' : '#e2683c'
    c.beginPath()
    c.arc((eye.centre.x - view.x) * view.scale, (eye.centre.y - view.y) * view.scale,
      eye.iris * view.scale, 0, Math.PI * 2)
    c.stroke()
  }
}

// open the page with ?debug to see these
function showNumbers(eye, view) {
  $('numbers').hidden = false
  $('numbers').textContent = `video ${video.videoWidth}x${video.videoHeight}\n` + (eye
    ? `size ${eye.size} (need ${Math.round(view.need)})\nface ${(eye.faceWidth / view.w).toFixed(2)}\n` +
      `light ${eye.light.toFixed(0)}  contrast ${eye.contrast.toFixed(0)}\nglare ${eye.glare.toFixed(3)}\nsharp ${eye.sharp.toFixed(1)}\n` +
      `open ${eye.open.toFixed(2)}\ngaze ${eye.gaze.toFixed(2)}  turn ${eye.turn.toFixed(2)}`
    : 'no face')
}

// ---------- after the photo

function put(id, canvas) {
  $(id).replaceChildren(canvas)
}

// a small pupil hides most of the lens, so ask for one more photo. only once,
// some people just have small pupils
function checkPupil() {
  best.pupil = pupilWidth(best.photo)
  if (firstTry) {
    // not found is fine, a cataract can make the pupil white or grey
    if (best.pupil !== null && best.pupil < firstTry.pupil) best = firstTry
  } else if (best.pupil !== null && best.pupil < SMALL_PUPIL && !retried[side]) {
    retried[side] = true
    firstTry = best
    return takePhoto(side)
  }
  confirmPhoto()
}

function confirmPhoto() {
  firstTry = null
  $('confirmTitle').textContent = t(side)
  put('taken', best.photo)
  show('confirm')
}

function usePhoto() {
  photos[side] = forModel(best.photo)
  $(side + 'Size').textContent = debug
    ? `${best.size} px -> 224 px, pupil ${best.pupil === null ? 'not found' : Math.round(best.pupil * 100) + '%'}`
      + (retried[side] ? ' (2 tries)' : '')
    : ''
  if (side === 'right') return takePhoto('left')
  stopCamera()
  for (const s of ['right', 'left']) {
    put(s + 'Photo', photos[s])
    photos[s].toBlob((blob) => {
      const a = $(s + 'Save')
      URL.revokeObjectURL(a.href)
      a.href = URL.createObjectURL(blob)
      a.download = `netra-${s}-${Date.now()}.jpg`
    }, 'image/jpeg', 0.95)
  }
  show('done')
  checkPhotos()
}

async function checkPhotos() {
  for (const s of ['right', 'left']) {
    $(s + 'Result').textContent = t('checking')
    $(s + 'Result').className = 'result'
  }
  for (const s of ['right', 'left']) {
    try {
      const { label, score } = await scorePhoto(photos[s])
      $(s + 'Result').textContent = t(label)
      $(s + 'Result').classList.add(label)
      if (debug) $(s + 'Size').textContent += `, score ${score.toFixed(2)}`
    } catch (e) {
      console.error(e)
      $(s + 'Result').textContent = t('checkFailed')
    }
  }
}

$('lang').onclick = () => setLang(lang === 'ne' ? 'en' : 'ne')
$('go').onclick = $('again').onclick = () => { photos = {}; retried = {}; takePhoto('right') }
$('retry').onclick = $('retake').onclick = () => takePhoto(side)
$('use').onclick = usePhoto

// phones kill the camera when you switch apps, so start it again when they come back
document.addEventListener('visibilitychange', () => {
  if ($('camera').hidden) return
  if (document.hidden) {
    turn++
    running = false
    stopCamera()
  } else takePhoto(side)
})

setLang(lang)
// start early, these take a few seconds
loadFinder().catch(console.error)
loadModel().catch(console.error)
