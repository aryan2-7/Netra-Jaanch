import { loadFinder, startCamera, stopCamera, findEye } from './camera.js'
import { pupilWidth } from './pupil.js'

const HOLD = 800 // ms everything has to stay ok
const MIN_SHOTS = 5
const FAR_SECONDS = 5 // time for the pupil to open
const FAR_SECONDS_AGAIN = 8 // the second time they may need to move out of the light too
// about 5% of the clear eyes in the training photos are under this
const SMALL_PUPIL = 0.2
const GIVE_UP = 20000 // ms to get a second photo before we carry on with the first

// Takes the photo of one eye. No buttons or words in here, so the app (EyeCamera.jsx)
// and the test page (camera-page.js) can both use it.
//
// onChange({ far, count, tell, checks }): what to show now. far is null when the dark screen
//   is gone, count is null while the camera starts. far and tell are names from src/text
// onPhoto(eye): the best frame, see findEye. eye.photo is the full size crop
// onFail(why): also a name from src/text
// onNumbers(eye, view): every frame, only for ?debug
export function eyeCapture({ video, overlay, side, onChange, onPhoto, onFail, onNumbers }) {
  let running = false
  let best, shots, okSince, badFrames
  let last // previous reading, to see if the phone is moving
  let lastTime
  let turn = 0 // goes up every time we start over, so an old countdown knows to stop
  let firstTry = null // the photo with a small pupil, while we try for a better one
  let retried = false
  let giveUpAt
  let told, toldAt
  let shown, shownAs

  // called every frame, but only tell the screen when something is different
  function change(part) {
    const next = { ...shown, ...part }
    const as = JSON.stringify(next)
    if (as === shownAs) return
    shown = next
    shownAs = as
    onChange(next)
  }

  async function start() {
    const mine = ++turn
    running = false
    last = null
    resetHold()
    told = null
    change({ far: firstTry ? 'smallPupil' : 'lookFar', count: null, tell: 'loading', checks: {} })
    clearOverlay()

    if (!navigator.mediaDevices) return fail('notHttps')
    try {
      await Promise.all([startCamera(video), loadFinder()])
    } catch (e) {
      if (mine !== turn) return
      console.error(e)
      if (e.name === 'NotAllowedError') return fail('blocked')
      if (e.name === 'NotFoundError') return fail('noCamera')
      return fail('other')
    }
    // only now, so the "allow camera" question does not eat the countdown
    for (let s = firstTry ? FAR_SECONDS_AGAIN : FAR_SECONDS; s > 0; s--) {
      if (mine !== turn) return
      change({ count: s })
      await new Promise((done) => setTimeout(done, 1000))
    }
    if (mine !== turn) return
    change({ far: null })
    giveUpAt = performance.now() + GIVE_UP
    running = true
    requestAnimationFrame(() => tick(mine))
  }

  function stop() {
    turn++
    running = false
    stopCamera()
  }

  function fail(why) {
    stop()
    onFail(why)
  }

  function resetHold() {
    best = null
    shots = 0
    okSince = 0
    badFrames = 0
  }

  function tick(mine) {
    if (!running || mine !== turn) return
    requestAnimationFrame(() => tick(mine))
    if (video.currentTime === lastTime) return
    lastTime = video.currentTime

    const now = performance.now()
    const eye = findEye(video, side)
    const view = visiblePart(video, overlay)
    const { checks, say } = judge(eye, view, speed(eye, last, now))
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
    change({ checks })
    const progress = okSince ? Math.min(1, (now - okSince) / HOLD) : 0
    draw(overlay, eye, view, progress)
    onNumbers?.(eye, view)

    if (progress === 1 && shots >= MIN_SHOTS) {
      running = false
      checkPupil()
    } else if (firstTry && !okSince && now > giveUpAt) {
      // softer light can be too dark for the light check, dont leave them stuck here
      running = false
      best = firstTry
      finish()
    }
  }

  // a small pupil hides most of the lens, so ask for one more photo. only once,
  // some people just have small pupils
  function checkPupil() {
    best.pupil = pupilWidth(best.photo)
    if (firstTry) {
      // not found is fine, a cataract can make the pupil white or grey
      if (best.pupil !== null && best.pupil < firstTry.pupil) best = firstTry
    } else if (best.pupil !== null && best.pupil < SMALL_PUPIL && !retried) {
      retried = true
      firstTry = best
      return start()
    }
    finish()
  }

  function finish() {
    firstTry = null
    onPhoto({ ...best, retried })
  }

  // dont change the words too fast, nobody can read that
  function tell(key) {
    const now = performance.now()
    if (key === told || (told && now - toldAt < 500)) return
    told = key
    toldAt = now
    change({ tell: key })
  }

  function clearOverlay() {
    overlay.getContext('2d').clearRect(0, 0, overlay.width, overlay.height)
  }

  return { start, stop }
}

// how fast the eye moves on screen, in iris widths per second
function speed(eye, last, now) {
  if (!eye || !last) return Infinity
  const d = Math.hypot(eye.centre.x - last.centre.x, eye.centre.y - last.centre.y)
  return (d / eye.iris / (now - last.now)) * 1000
}

// the video is cropped to fill the screen, this is the part people can see (in video pixels)
function visiblePart(video, overlay) {
  const box = overlay.getBoundingClientRect()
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

function draw(overlay, eye, view, progress) {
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
  c.fillStyle = 'rgba(0, 0, 0, 0.5)'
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
    c.lineWidth = 10
    c.beginPath()
    c.ellipse(w / 2, h / 2, rx, ry, 0, -Math.PI / 2, -Math.PI / 2 + progress * Math.PI * 2)
    c.stroke()
  }

  // ring on the eye we are looking at
  if (eye) {
    c.lineWidth = 3
    c.strokeStyle = progress ? '#fff' : '#f4c05f'
    c.beginPath()
    c.arc((eye.centre.x - view.x) * view.scale, (eye.centre.y - view.y) * view.scale,
      eye.iris * view.scale, 0, Math.PI * 2)
    c.stroke()
  }
}
