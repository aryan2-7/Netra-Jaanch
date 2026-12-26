import { loadFinder, startCamera, canFlip, stopCamera, visiblePart, findEye, copyFrame, finalPhoto } from './camera.js'
import { pupilWidth } from './pupil.js'

const HOLD = 800 // ms everything has to stay ok
const MIN_SHOTS = 5
const FAR_SECONDS = 5 // time for the pupil to open
const FAR_SECONDS_AGAIN = 8 // the second time they may need to move out of the light too
const SETTLE = 600 // ms a camera that just opened needs for its light and focus
// about 5% of the clear eyes in the training photos are under this
const SMALL_PUPIL = 0.2
const GIVE_UP = 20000 // ms to get a second photo before we carry on with the first
const MAX_SPREAD = 0.06 // how much the circles may differ, in iris radiuses
const MAX_REFUSED = 2 // after this many the person decides, an unusual eye should not get stuck
const SPEED_OVER = 120 // ms between the two places we compare to see how fast the eye moves
const STUCK = 3000 // ms of blurry but not moving: too close for this phone to focus
const OTHER_EYE = 5000 // ms we keep saying it is the other eye. it can be wrong, so never block
// how wide the iris should be, compared to the short side of the picture on screen
const IRIS = { min: 0.13, ring: 0.17, max: 0.24 }
const MIN_PIXELS = 80 // smallest eye photo we accept, only old cameras without zoom get near this

// Takes the photo of one eye. No buttons or words in here, so the app (EyeCamera.jsx)
// and the test page (camera-page.js) can both use it.
//
// lookFar: start with the "look far away" countdown. once per person is enough, onLookedFar()
//   says it is done, so the other eye can go without
// front: use the front camera. onFlip(front) says when that changed, so the other eye can
//   start with the same camera
// onChange({ far, count, tell, checks, flip, mirrored }): what to show now. far is null when the dark screen
//   is gone, count is null while the camera starts. far and tell are names from src/text.
//   flip is true if there is another camera, mirrored if people see the picture mirrored
// onPhoto(eye): the best frame, see findEye. eye.photo is the full size crop.
//   eye.otherEye is true if it looked like the wrong eye
// onFail(why): also a name from src/text
// onNumbers(eye, view): every frame, only for ?debug
export function eyeCapture({ video, overlay, side, lookFar = true, onLookedFar, front = false, onFlip, onChange, onPhoto, onFail, onNumbers }) {
  let running = false
  let best, shots, okSince, badFrames
  let trail // where the eye was in the last moments, to see if the phone is moving
  let lastTime
  let turn = 0 // goes up every time we start over, so an old countdown knows to stop
  let firstTry = null // the photo with a small pupil, while we try for a better one
  let retried = false
  let giveUpAt
  let settledAt
  let told, toldAt
  let blurrySince // blurry while the phone is not moving
  let noseRight // average of the last frames: 1 = the nose is on the right of the picture
  let otherSince
  let refused
  const kept = document.createElement('canvas') // the whole frame of the best photo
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

  // countdown is false after a flip, their eyes had the time already
  async function start(countdown = true) {
    const mine = ++turn
    running = false
    trail = []
    blurrySince = otherSince = refused = 0
    noseRight = 0.5
    resetHold()
    told = null
    const far = !countdown ? null : firstTry ? 'smallPupil' : lookFar ? 'lookFar' : null
    change({ far: far || 'loading', count: null, tell: 'loading', checks: {} })
    clearOverlay()

    if (!navigator.mediaDevices) return fail('notHttps')
    loadFinder().catch(() => {}) // start on it already. if it fails we try again below
    if (far) {
      // the camera is off, and not even asked for, until they are done looking away
      stopCamera()
      for (let s = firstTry ? FAR_SECONDS_AGAIN : FAR_SECONDS; s > 0; s--) {
        change({ count: s })
        await new Promise((done) => setTimeout(done, 1000))
        if (mine !== turn) return
      }
      change({ count: null })
      lookFar = false
      onLookedFar?.()
    }
    let flip
    try {
      // without a countdown there may be no await before this. after a "no", iPhones only show
      // the "allow camera" question again if we ask right when someone taps "try again"
      await Promise.all([startCamera(video, front), loadFinder()])
      flip = await canFlip()
    } catch (e) {
      if (mine !== turn) return
      console.error(e)
      if (front) useFront(false) // so "try again" does not get stuck on a broken front camera
      // no camera for the second photo, but the first one is good enough
      if (firstTry) {
        best = firstTry
        return finish()
      }
      if (e.name === 'NotAllowedError') return fail('blocked')
      if (e.name === 'NotFoundError') return fail('noCamera')
      return fail('other')
    }
    if (mine !== turn) return
    change({ far: null, flip, mirrored: visiblePart(video, overlay).mirrored })
    settledAt = performance.now() + SETTLE
    giveUpAt = performance.now() + GIVE_UP
    running = true
    loop(mine)
  }

  function useFront(yes) {
    front = yes
    onFlip?.(front)
  }

  function flip() {
    stop() // most phones can only have one camera on
    useFront(!front)
    start(false)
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

  async function loop(mine) {
    try {
      while (running && mine === turn) {
        await new Promise(requestAnimationFrame)
        if (!running || mine !== turn) return
        if (video.currentTime === lastTime) continue
        lastTime = video.currentTime
        await tick(mine)
      }
    } catch (e) {
      if (mine !== turn) return
      console.error(e)
      fail('other')
    }
  }

  async function tick(mine) {
    const view = visiblePart(video, overlay)
    const eye = await findEye(video, view)
    if (mine !== turn) return

    const now = performance.now()
    if (!eye) trail = []
    else trail.push({ centre: eye.centre, now })
    while (trail.length > 1 && now - trail[1].now >= SPEED_OVER) trail.shift()
    const moving = speed(eye, trail[0], now)
    const { checks, say: seen } = judge(eye, view, moving)

    if (eye && eye.open > 0.5) noseRight += (eye.nose - noseRight) * 0.15
    let say = seen
    if (isOtherEye() && (say === 'hold' || say === 'still')) {
      if (!otherSince) otherSince = now
      if (now - otherSince < OTHER_EYE) say = 'otherEye'
    }
    if (seen !== 'still' || moving >= 2) blurrySince = 0
    else if (!blurrySince) blurrySince = now
    else if (say === 'still' && now - blurrySince > STUCK) say = 'back'

    if (say === 'hold') {
      if (!okSince) okSince = now
      shots++
      if (!best || eye.sharp > best.sharp) {
        best = eye
        copyFrame(kept)
      }
    } else if (++badFrames > 3) {
      // a few bad frames per photo is fine, more than that means start over
      resetHold()
    }

    // the first circle on a new eye is still rough, wait a moment before saying anything. and
    // dont complain about the light or focus of a camera that just opened
    const early = say !== 'hold' && now < settledAt
    if (!early && (!eye || moving !== Infinity)) tell(say)
    change({ checks })
    const progress = okSince ? Math.min(1, (now - okSince) / HOLD) : 0
    draw(overlay, eye, view, progress, checks.centred)
    onNumbers?.(eye && { ...eye, noseRight, moving }, view)

    if (progress === 1 && shots >= MIN_SHOTS) {
      const photo = await finalPhoto(kept, best)
      if (mine !== turn) return
      // the circle jumped around or the eye is not really open: go on looking
      if ((photo.spread > MAX_SPREAD || photo.open < 0.5) && refused++ < MAX_REFUSED) return resetHold()
      running = false
      best = { ...photo, otherEye: isOtherEye() }
      // show it the way they just saw it. this is only css, the model gets the real one
      if (view.mirrored) best.photo.style.transform = 'scaleX(-1)'
      checkPupil()
    } else if (firstTry && !okSince && now > giveUpAt) {
      // softer light can be too dark for the light check, dont leave them stuck here
      running = false
      best = firstTry
      finish()
    }
  }

  // someone's right eye has the nose on the right side of the picture, the left eye on the left
  function isOtherEye() {
    const wrongSide = side === 'right' ? 1 - noseRight : noseRight
    if (wrongSide < 0.5) otherSince = 0 // they moved to the correct eye
    return wrongSide > 0.75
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

  return { start, stop, flip }
}

// how fast the eye moves on screen, in iris widths per second. from one frame to the next is
// too short, the small wobble of the circle would look like fast movement
function speed(eye, before, now) {
  if (!eye || now - before.now < SPEED_OVER) return Infinity
  const d = Math.hypot(eye.centre.x - before.centre.x, eye.centre.y - before.centre.y)
  return (d / eye.iris / (now - before.now)) * 1000
}

// light and sharp limits come from running photoStats on the training photos:
// about 97% of them are above 4 for sharp, slightly blurred copies mostly are not.
// 70 and 32 keep about 95%, and refuse the dark phone photos where the pupil was hard to see
function judge(eye, view, moving) {
  const checks = { centred: false, lit: false, open: false, sharp: false }
  if (!eye) return { checks, say: 'noEye' }
  // the circle means nothing on a closed eye, so the other checks have to wait
  if (eye.open < 0.5) return { checks, say: 'wider' }

  const wide = eye.iris / view.side
  const offX = Math.abs(eye.centre.x - view.x - view.w / 2) / view.side
  const offY = Math.abs(eye.centre.y - view.y - view.h / 2) / view.side

  let where = null
  if (wide > IRIS.max) where = 'back'
  else if (wide < IRIS.min || eye.size < MIN_PIXELS) where = 'closer'
  else if (offX > 0.13 || offY > 0.13) where = 'centre'

  let light = null
  if (eye.light < 70 || eye.contrast < 32) light = 'dark'
  else if (eye.light > 200 || eye.glare > 0.08) light = 'bright'

  checks.open = true
  checks.centred = !where
  checks.lit = !light
  checks.sharp = eye.sharp > 4 && moving < 2

  let say = 'hold'
  if (where) say = where
  else if (light) say = light
  else if (!checks.sharp) say = 'still'
  return { checks, say }
}

function draw(overlay, eye, view, progress, centred) {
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
  const side = Math.min(w, h)
  const x = w / 2
  const y = h / 2

  // big ring around the eye, it fills up while we wait
  const ring = side * 0.42
  c.fillStyle = 'rgba(0, 0, 0, 0.55)'
  c.beginPath()
  c.rect(0, 0, w, h)
  c.arc(x, y, ring, 0, Math.PI * 2)
  c.fill('evenodd')
  c.lineWidth = 3
  c.strokeStyle = '#fff'
  c.beginPath()
  c.arc(x, y, ring, 0, Math.PI * 2)
  c.stroke()
  if (progress) {
    c.lineWidth = 10
    c.beginPath()
    c.arc(x, y, ring, -Math.PI / 2, -Math.PI / 2 + progress * Math.PI * 2)
    c.stroke()
  }

  const found = eye && eye.open > 0.5
  if (!centred) {
    // where the iris should be and how big
    c.lineWidth = 3
    c.setLineDash([7, 7])
    c.strokeStyle = 'rgba(255, 255, 255, 0.85)'
    c.beginPath()
    c.arc(x, y, (side * IRIS.ring) / 2, 0, Math.PI * 2)
    c.stroke()
    if (!found) {
      const a = side * 0.24
      c.beginPath()
      c.moveTo(x - a, y)
      c.quadraticCurveTo(x, y - a * 0.95, x + a, y)
      c.quadraticCurveTo(x, y + a * 0.95, x - a, y)
      c.stroke()
    }
    c.setLineDash([])
  }
  if (found) {
    // ring on the iris we found
    c.lineWidth = 3
    c.strokeStyle = progress ? '#fff' : '#f4c05f'
    c.beginPath()
    const irisX = (eye.centre.x - view.x) * view.scale
    c.arc(view.mirrored ? w - irisX : irisX, (eye.centre.y - view.y) * view.scale,
      (eye.iris / 2) * view.scale, 0, Math.PI * 2)
    c.stroke()
  }
}
