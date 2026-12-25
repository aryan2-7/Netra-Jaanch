// Quick vision test for one person: arm's length, cover one eye, start, swipe.
// onDone gets { sight, sd, limit, pass } from acuity.js, or null if it was stopped.
import { useEffect, useRef, useState } from 'react'
import { ArrowUp } from 'lucide-react'
import { RULES, step } from './acuity.js'
import { drawable, letterPx, letterSizes, load } from './real-size.js'
import { LETTERS } from './letters.js'

const TURN = { right: 0, down: 90, left: 180, up: 270 }
const DIRECTIONS = ['up', 'right', 'down', 'left']
const GAP_MS = 350
const SWIPE_PX = 30
const pick = (list) => list[Math.floor(Math.random() * list.length)]
const shuffle = (list) => list.map((v) => [Math.random(), v]).sort((a, b) => a[0] - b[0]).map((v) => v[1])
// what to show next. letters come with four to choose from
function question(kind, before) {
  if (kind === 'e') return { shown: pick(DIRECTIONS) }
  const shown = pick(Object.keys(LETTERS).filter((c) => c !== before))
  const others = shuffle(Object.keys(LETTERS).filter((c) => c !== shown)).slice(0, 3)
  return { shown, choices: shuffle([shown, ...others]) }
}

export const TEXT = {
  ne: {
    eye: { right: 'दायाँ आँखा', left: 'बायाँ आँखा' },
    cover: { right: 'बायाँ आँखा छोप्नुहोस्', left: 'दायाँ आँखा छोप्नुहोस्' },
    arm: 'हात तन्काएर फोन टाढा समाउनुहोस्',
    swipe: 'E को खुला भाग जता छ, त्यतै औँला तान्नुहोस्',
    start: 'सुरु गर्नुहोस्',
    ask: 'E को खुला भाग कता छ?',
    choose: 'माथि देखिने अक्षर तल छान्नुहोस्',
    askLetter: 'कुन अक्षर देखियो?',
    cannot: 'देखिँदैन',
    stop: 'रोक्नुहोस्',
    dir: { up: 'माथि', down: 'तल', left: 'बायाँ', right: 'दायाँ' },
  },
  en: {
    eye: { right: 'Right eye', left: 'Left eye' },
    cover: { right: 'Cover your left eye', left: 'Cover your right eye' },
    arm: 'Hold the phone at arm’s length',
    swipe: 'Swipe the way the E opens',
    start: 'Start',
    ask: 'Which way does the E open?',
    choose: 'Find the same letter below',
    askLetter: 'Which letter is it?',
    cannot: 'Cannot see it',
    stop: 'Stop',
    dir: { up: 'Up', down: 'Down', left: 'Left', right: 'Right' },
  },
}

function LetterE({ px, size, direction }) {
  return (
    <svg width={px} height={px} viewBox="0 0 5 5" aria-hidden="true"
      data-direction={direction} data-size={size.toFixed(3)}
      style={{ transform: `rotate(${TURN[direction]}deg)`, flexShrink: 0 }}>
      <path d="M0 0H5V1H1V2H5V3H1V4H5V5H0Z" fill="#000" />
    </svg>
  )
}

// stand-in until the real picture is made
function ArmPicture() {
  return (
    <svg viewBox="0 0 320 170" aria-hidden="true" className="max-h-[190px] w-full" fill="none"
      stroke="#2A1420" strokeWidth="5" strokeLinecap="round" strokeLinejoin="round">
      <path d="M18 168V146Q20 118 52 116H84Q110 118 112 146V168" fill="#003893" />
      <circle cx="68" cy="66" r="42" fill="#E8B796" />
      <path d="M26 62Q26 22 68 22Q104 22 110 54Q80 58 66 44Q50 62 26 62Z" fill="#2A1420" />
      <circle cx="94" cy="68" r="4" fill="#2A1420" stroke="none" />
      <path d="M92 132L236 112" stroke="#2A1420" strokeWidth="27" />
      <path d="M92 132L236 112" stroke="#E8B796" strokeWidth="17" />
      <rect x="236" y="34" width="26" height="104" rx="8" fill="#fff" />
      <path d="M124 68H218M136 57L124 68L136 79M206 57L218 68L206 79" stroke="#BE1440" />
    </svg>
  )
}

function Letter({ px, size, name }) {
  const { w, d } = LETTERS[name]
  return (
    <svg width={(px * w) / 1000} height={px} viewBox={`0 0 ${w} 1000`} aria-hidden="true" data-direction={name} data-size={size.toFixed(3)} style={{ flexShrink: 0 }}>
      <path d={d} fill="#000" />
    </svg>
  )
}

// kind: 'letters' or 'e' for people who do not know the letters. startNow: the app shows its own first page
export function QuickE({ eye, kind = 'letters', lang = 'ne', startNow = false, onDone, children }) {
  const t = TEXT[lang]
  const [phase, setPhase] = useState(startNow ? 3 : 'intro') // intro, 3, 2, 1, test
  const [answers, setAnswers] = useState([])
  const [q, setQ] = useState(() => question(kind))
  const [blank, setBlank] = useState(false)
  const locked = useRef(false) // a swipe that ends on a button must not answer twice
  const from = useRef(null)
  const [me] = useState(load)
  const [sizes] = useState(() => (kind === 'e' ? drawable(me) : letterSizes(me)))
  const plain = sizes.map((s) => s.size)
  const { size } = step(answers, plain)

  // time to stretch the arm and cover the eye
  useEffect(() => {
    if (typeof phase !== 'number') return
    const id = setTimeout(() => setPhase(phase > 1 ? phase - 1 : 'test'), 1000)
    return () => clearTimeout(id)
  }, [phase])

  useEffect(() => {
    if (!blank) return
    const id = setTimeout(() => { locked.current = false; setBlank(false) }, GAP_MS)
    return () => clearTimeout(id)
  }, [blank])

  function answer(given) {
    if (locked.current || size === undefined) return
    locked.current = true
    const all = [...answers, { size, shown: q.shown, given }]
    const { result } = step(all, plain)
    if (result) return onDone(result, all)
    setAnswers(all)
    setQ(question(kind, q.shown))
    setBlank(true)
  }

  function lift(e) {
    if (!from.current || kind !== 'e') return
    const dx = e.clientX - from.current.x
    const dy = e.clientY - from.current.y
    from.current = null
    if (Math.max(Math.abs(dx), Math.abs(dy)) < SWIPE_PX) return
    answer(Math.abs(dx) > Math.abs(dy) ? (dx > 0 ? 'right' : 'left') : dy > 0 ? 'down' : 'up')
  }

  if (phase === 'intro') {
    return (
      <section className="flex flex-1 flex-col justify-between gap-5 p-5">
        <div className="flex flex-col gap-5">
          <h1 className="text-[30px] font-bold leading-tight">{t.eye[eye]}</h1>
          <ArmPicture />
          <ol className="flex flex-col gap-3 text-[21px] font-semibold leading-snug">
            {[t.arm, t.cover[eye], kind === 'e' ? t.swipe : t.choose].map((line, i) => (
              <li key={line} className="flex items-start gap-3">
                <span className="grid h-9 w-9 flex-none place-items-center rounded-full bg-brand-light text-brand">
                  {lang === 'ne' ? '१२३'[i] : i + 1}
                </span>
                <span className="pt-0.5">{line}</span>
              </li>
            ))}
          </ol>
        </div>
        {children}
        <button type="button" onClick={() => setPhase(3)}
          className="min-h-[64px] w-full rounded-[20px] bg-brand text-[22px] font-bold text-white active:bg-brand-dark">
          {t.start}
        </button>
      </section>
    )
  }

  if (phase !== 'test') {
    return (
      <section className="flex flex-1 flex-col items-center justify-center gap-4 bg-white p-6 text-center">
        <p className="text-[96px] font-bold leading-none text-brand">{lang === 'ne' ? ' १२३'[phase] : phase}</p>
        <p className="text-[24px] font-bold">{t.cover[eye]}</p>
      </section>
    )
  }

  const arrow = (d, place, spin) => (
    <button type="button" onClick={() => answer(d)} aria-label={t.dir[d]}
      className={`${place} grid h-[64px] w-[84px] place-items-center rounded-[20px] bg-brand text-white active:bg-brand-dark`}>
      <ArrowUp className={`h-10 w-10 ${spin}`} strokeWidth={2.4} />
    </button>
  )

  return (
    <section className="flex flex-1 select-none flex-col bg-white" style={{ touchAction: 'none' }}
      onPointerDown={(e) => { from.current = { x: e.clientX, y: e.clientY } }}
      onPointerUp={lift} onPointerCancel={() => { from.current = null }}>
      <div className="h-1.5 bg-brand-light"><div className="h-full bg-brand" style={{ width: `${(100 * answers.length) / RULES.max}%` }} /></div>
      <div className="flex items-center justify-between px-5 pt-3">
        <span className="text-[20px] font-bold">{t.eye[eye]}</span>
        <button type="button" onClick={() => onDone(null, answers)}
          className="min-h-11 rounded-xl px-3 text-[17px] font-bold text-brand">{t.stop}</button>
      </div>
      <div className="grid min-h-[130px] flex-1 place-items-center">
        {!blank && size !== undefined && (kind === 'e'
          ? <LetterE px={sizes.find((s) => s.size === size).px} size={size} direction={q.shown} />
          : <Letter px={letterPx(me, size, LETTERS[q.shown].add)} size={size} name={q.shown} />)}
      </div>
      <p className="px-5 pb-2 text-center text-[22px] font-bold">{kind === 'e' ? t.ask : t.askLetter}</p>
      {kind === 'e' ? (
      <div className="grid grid-cols-3 justify-center gap-x-3 gap-y-1.5 self-center">
        {arrow('up', 'col-start-2', '')}
        {arrow('left', 'col-start-1 row-start-2', '-rotate-90')}
        {arrow('right', 'col-start-3 row-start-2', 'rotate-90')}
        {arrow('down', 'col-start-2 row-start-3', 'rotate-180')}
      </div>
      ) : (
        <div className="grid grid-cols-2 gap-3 px-5">
          {q.choices.map((c, i) => (
            <button key={i} type="button" onClick={() => answer(c)}
              className="h-[84px] rounded-[20px] bg-brand text-[46px] font-extrabold leading-none text-white active:bg-brand-dark">
              {blank ? '' : c}
            </button>
          ))}
        </div>
      )}
      <div className="px-5 pb-5 pt-3">
        <button type="button" onClick={() => answer('cannot-see')}
          className="min-h-[60px] w-full rounded-[18px] border-[2.5px] border-brand bg-brand-light text-[22px] font-bold text-brand">
          {t.cannot}
        </button>
      </div>
    </section>
  )
}
