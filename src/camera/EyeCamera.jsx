import { useEffect, useRef, useState } from 'react'
import { SwitchCamera } from 'lucide-react'
import { TopBar } from '../components/TopBar.jsx'
import { t, toLocalDigits } from '../i18n.js'
import en from '../text/en.json'
import ne from '../text/ne.json'
import { forModel } from './camera.js'
import { eyeCapture } from './capture.js'

const TEXT = { en: en.camera, ne: ne.camera }
const CHECKS = ['centred', 'lit', 'open', 'sharp']
const MAIN = 'w-full min-h-[64px] px-4 rounded-[20px] bg-white text-ink text-[22px] font-bold active:bg-slate-200'
const OTHER = 'w-full min-h-[56px] px-4 rounded-[20px] border-2 border-white/70 text-white text-[20px] font-bold active:bg-white/20'

// Takes the photo of one eye. eye is the person's own 'right' or 'left'.
// lookFar starts with the "look far away" countdown. once per person is enough, onLookedFar
// is called when it is done.
// front is the front camera, onFlip(front) is called when they flip to the other one.
// onDone gets the 224x224 canvas the model needs, or null if they went back.
export function EyeCamera({ eye, lang, lookFar = true, onLookedFar, front, onFlip, onDone }) {
  const video = useRef(null)
  const overlay = useRef(null)
  const capture = useRef(null)
  const [view, setView] = useState('camera') // 'camera' | 'confirm' | 'problem'
  const [now, setNow] = useState({ far: lookFar ? 'lookFar' : 'loading', count: null, tell: 'loading', checks: {} })
  const [photo, setPhoto] = useState(null)
  const [otherEye, setOtherEye] = useState(false) // it looked like the wrong eye
  const [why, setWhy] = useState('other')
  const text = TEXT[lang]
  // someone's right eye has the nose on the right of the picture, unless it is mirrored
  const noseRight = (eye === 'right') !== !!now.mirrored

  useEffect(() => {
    const mine = eyeCapture({
      video: video.current,
      overlay: overlay.current,
      side: eye,
      lookFar,
      onLookedFar,
      front,
      onFlip,
      onChange: setNow,
      onPhoto: (best) => { setPhoto(best.photo); setOtherEye(best.otherEye); setView('confirm') },
      onFail: (reason) => { setWhy(reason); setView('problem') },
    })
    capture.current = mine
    return mine.stop
  }, [eye])

  // phones kill the camera when you switch apps, so start it again when they come back
  useEffect(() => {
    if (view !== 'camera') return
    const onSwitch = () => (document.hidden ? capture.current.stop() : capture.current.start())
    capture.current.start()
    document.addEventListener('visibilitychange', onSwitch)
    return () => document.removeEventListener('visibilitychange', onSwitch)
  }, [view, eye])

  const again = () => setView('camera')

  return (
    <section className="nj-cam relative flex flex-col h-dvh bg-[#17100D] text-white">
      <TopBar
        lang={lang}
        title={t(lang, eye === 'right' ? 'rightEyeShort' : 'leftEyeShort')}
        showBack
        onBack={() => onDone(null)}
        inverted
      />

      {/* everything else goes on top of the camera, phones can pause a video that is not shown */}
      <div className="relative flex-1 min-h-0 flex flex-col">
        <p role="status" className="min-h-[70px] flex items-center justify-center text-center text-[22px] leading-[1.3] font-semibold px-5 pb-3">
          {text[now.tell]}
        </p>

        <div className="relative flex-1 min-h-0 bg-black overflow-hidden">
          <video ref={video} playsInline muted className="absolute inset-0 w-full h-full object-cover" />
          <canvas ref={overlay} className="absolute inset-0 w-full h-full" />
          {/* which way the nose should be, so they don't photograph the other eye */}
          <span className={`absolute bottom-3 px-3 py-1 rounded-full bg-black/60 text-[18px] font-semibold ${noseRight ? 'right-3' : 'left-3'}`}>
            {noseRight ? `${text.nose} →` : `← ${text.nose}`}
          </span>
          {now.flip && (
            <button
              type="button"
              onClick={() => capture.current.flip()}
              aria-label={text.flip}
              className="absolute top-3 right-3 w-14 h-14 grid place-items-center rounded-full bg-black/60 text-white active:bg-white/20"
            >
              <SwitchCamera className="w-7 h-7" strokeWidth={2.2} />
            </button>
          )}
        </div>

        <ul className="grid grid-cols-4 px-2 pt-3 pb-5 flex-none">
          {CHECKS.map((check) => (
            <li key={check} className="text-center text-[17px] font-semibold leading-[1.3] flex flex-col items-center gap-1.5">
              <span
                className={`w-6 h-6 rounded-full border-[3px] border-white ${now.checks[check] ? 'bg-white' : ''}`}
                aria-hidden="true"
              />
              <span>{text[check]}</span>
            </li>
          ))}
        </ul>

        {view === 'camera' && now.far && (
          <div className="absolute inset-0 bg-black p-6 flex flex-col items-center justify-center gap-5 text-center">
            <strong role="status" className="text-[28px] leading-[1.35] font-semibold text-white/70">{text[now.far]}</strong>
            <b className="text-[88px] leading-[1.2] font-semibold text-white/50">
              {now.count === null ? '…' : toLocalDigits(now.count, lang)}
            </b>
          </div>
        )}

        {view === 'confirm' && (
          <div className="absolute inset-0 bg-[#17100D] px-5 pb-5 flex flex-col gap-4">
            <div
              ref={(box) => { box?.replaceChildren(photo) }}
              className="flex-1 min-h-0 flex items-center justify-center [&>canvas]:max-w-full [&>canvas]:max-h-full [&>canvas]:w-[340px] [&>canvas]:aspect-square [&>canvas]:object-contain [&>canvas]:rounded-2xl"
            />
            {otherEye && (
              <p className="rounded-2xl bg-gold text-ink px-4 py-3 text-center text-[20px] leading-[1.3] font-bold">
                {text.otherEye}<br />{text[`${eye}Really`]}
              </p>
            )}
            <p className="text-center text-[22px] leading-[1.3] font-semibold">{text.isClear}</p>
            <button type="button" className={MAIN} onClick={() => onDone(forModel(photo))}>{text.use}</button>
            <button type="button" className={OTHER} onClick={again}>{text.retake}</button>
          </div>
        )}

        {view === 'problem' && (
          <div className="absolute inset-0 bg-[#17100D] px-5 pb-5 flex flex-col gap-3">
            <h1 className="mt-auto text-[28px] leading-[1.3] font-bold">{text.problem}</h1>
            <p className="mb-auto text-[20px] leading-[1.4]">{text[why]}</p>
            <button type="button" className={MAIN} onClick={again}>{text.retry}</button>
          </div>
        )}
      </div>
    </section>
  )
}
