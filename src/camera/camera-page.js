import { loadFinder, stopCamera, forModel } from './camera.js'
import { eyeCapture } from './capture.js'
import { loadModel, scorePhoto } from './eye-model.js'

const $ = (id) => document.getElementById(id)
const video = $('video')
const debug = new URLSearchParams(location.search).has('debug')

const text = {}
for (const l of ['ne', 'en']) {
  const file = await fetch(new URL(`../text/${l}.json`, import.meta.url))
  text[l] = (await file.json()).camera
}

let lang = localStorage.lang || 'ne'
let side = 'right'
let photos = {}
let lookedFar = false // one countdown is enough for both eyes
let front = false // the back camera, until they flip it
let capture
let best

function t(key) {
  return text[lang][key]
}

function setLang(l) {
  lang = localStorage.lang = l
  document.documentElement.lang = l
  for (const el of document.querySelectorAll('[data-t]')) el.textContent = t(el.dataset.t)
  $('flip').setAttribute('aria-label', t('flip'))
  $('lang').textContent = t('otherLang')
}

function show(id) {
  for (const s of document.querySelectorAll('section')) s.hidden = s.id !== id
}

// ---------- taking the photo

function startEye(which) {
  side = which
  capture = eyeCapture({
    video,
    overlay: $('overlay'),
    side,
    lookFar: !lookedFar,
    onLookedFar: () => { lookedFar = true },
    front,
    onFlip: (now) => { front = now },
    onChange: showCamera,
    onPhoto: confirmPhoto,
    onFail: fail,
    onNumbers: debug ? showNumbers : undefined,
  })
  takePhoto()
}

function takePhoto() {
  $('which').textContent = $('farWhich').textContent = t(side)
  show('camera')
  capture.start()
}

function showCamera({ far, count, tell, checks, flip, mirrored }) {
  // someone's right eye has the nose on the right of the picture, unless it is mirrored
  const noseRight = (side === 'right') !== !!mirrored
  $('nose').textContent = noseRight ? `${t('nose')} →` : `← ${t('nose')}`
  $('nose').className = noseRight ? 'right' : 'left'
  $('flip').hidden = !flip
  $('far').hidden = !far
  if (far) $('farTell').textContent = t(far)
  // not every phone browser has Nepali numbers
  $('count').textContent = count === null ? '…' : lang === 'ne' ? '०१२३४५६७८९'[count] : count
  $('tell').textContent = t(tell)
  for (const li of $('checks').children) li.classList.toggle('ok', !!checks[li.dataset.check])
}

function fail(why) {
  $('why').textContent = t(why)
  show('problem')
}

// open the page with ?debug to see these
function showNumbers(eye, view) {
  $('numbers').hidden = false
  $('numbers').textContent = `video ${video.videoWidth}x${video.videoHeight}\n` + (eye
    ? `size ${eye.size}\niris ${(eye.iris / view.side).toFixed(2)} of the screen\n` +
      `light ${eye.light.toFixed(0)}  contrast ${eye.contrast.toFixed(0)}\nglare ${eye.glare.toFixed(3)}\nsharp ${eye.sharp.toFixed(1)}  moving ${eye.moving.toFixed(1)}\n` +
      `open ${eye.open.toFixed(2)}\nnose right ${eye.noseRight.toFixed(2)}`
    : 'no eye')
}

// ---------- after the photo

function put(id, canvas) {
  $(id).replaceChildren(canvas)
}

function confirmPhoto(eye) {
  best = eye
  $('confirmTitle').textContent = t(side)
  put('taken', best.photo)
  $('other').hidden = !best.otherEye
  $('other').innerText = `${t('otherEye')}\n${t(side + 'Really')}`
  show('confirm')
}

function usePhoto() {
  photos[side] = forModel(best.photo)
  $(side + 'Size').textContent = debug
    ? `${best.size} px -> 224 px, pupil ${best.pupil === null ? 'not found' : Math.round(best.pupil * 100) + '%'}`
      + (best.retried ? ' (2 tries)' : '')
    : ''
  if (side === 'right') return startEye('left')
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
$('go').onclick = $('again').onclick = () => { photos = {}; lookedFar = false; front = false; startEye('right') }
$('retry').onclick = $('retake').onclick = takePhoto
$('flip').onclick = () => capture.flip()
$('use').onclick = usePhoto

// phones kill the camera when you switch apps, so start it again when they come back
document.addEventListener('visibilitychange', () => {
  if ($('camera').hidden) return
  if (document.hidden) capture.stop()
  else takePhoto()
})

setLang(lang)
// start early, these take a few seconds
loadFinder().catch(console.error)
loadModel().catch(console.error)
