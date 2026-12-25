// Only for trying the quick test. Not part of the app. Add ?debug to see the sizes and answers.
import { useState } from 'react'
import { createRoot } from 'react-dom/client'
import { AlertTriangle, Info } from 'lucide-react'
import '../index.css'
import { QuickE, TEXT } from './quick-e.jsx'
import { toSnellen } from './acuity.js'
import { LETTERS } from './letters.js'
import { CARD_MM, load, save } from './real-size.js'

const UI = {
  ne: {
    head: {
      refer: ['आँखा अस्पतालमा जाँच गराउनुहोस्', 'नजिकको आँखा अस्पताल वा शिविरमा जानुहोस्।'],
      stopped: ['जाँच पूरा भएन', 'दुवै आँखा जाँच्न फेरि गर्नुहोस्।'],
      big: ['आँखा जाँच गराउनु राम्रो हुन्छ', 'सानो E देख्न गाह्रो भयो। आँखा अस्पतालमा देखाउनुहोस्।'],
      small: ['दुवै आँखाले सानो E देखे', 'तर यो जाँचले सबै समस्या भेट्टाउन सक्दैन। धमिलो देखिए वा अरू समस्या भए, आँखा अस्पतालमा जाँच गराउनुहोस्।'],
    },
    eye: { refer: 'ठूलो E पनि राम्ररी देखिएन', stopped: 'जाँच भएन', big: 'ठूलो E मात्र देखियो', small: 'सानो E पनि देखियो' },
    again: 'फेरि गर्नुहोस्', other: 'English', not: 'यो रोगको निदान होइन।',
    about: (a) => `${a} जति`, better: (a) => `${a} वा अझ राम्रो`, worse: '६/६० भन्दा कम',
    range: (a, b) => `${a} देखि ${b} सम्म हुन सक्छ`,
    normal: '६/६ सामान्य दृष्टि हो। दोस्रो अंक जति ठूलो, दृष्टि उति कमजोर।',
    far: 'यो नजिकको जाँच हो। यसले चश्माको पावर नाप्दैन, र टाढा धमिलो देखिने समस्या छुट्न सक्छ।',
    toE: 'अक्षर नचिन्ने भए E ले जाँच्नुहोस्', toLetters: 'नेपाली अक्षरले जाँच्नुहोस्', word: 'अक्षर',
    setup: 'फोन र दूरी मिलाउनुहोस् (एक पटक)', ready: 'फोन र दूरी मिलाइएको छ',
    card: 'बैंक कार्ड ठाडो पारेर राख्नुहोस्। बाकस कार्डको छोटो भाग जत्तिकै चौडा बनाउनुहोस्।',
    arm: 'हात तन्काउँदा आँखादेखि फोनसम्म', cm: 'से.मि.', save: 'मिल्यो',
  },
  en: {
    head: {
      refer: ['Get your eyes checked at an eye hospital', 'Go to the nearest eye hospital or eye camp.'],
      stopped: ['The test is not finished', 'Do it again to test both eyes.'],
      big: ['It is a good idea to get your eyes checked', 'The small E was hard to see. Visit an eye hospital.'],
      small: ['Both eyes saw the small E', 'But this check cannot find every problem. If things look blurry or anything else is wrong, get checked at an eye hospital.'],
    },
    eye: { refer: 'Could not see even the big E well', stopped: 'Not tested', big: 'Saw only the big E', small: 'Saw the small E too' },
    again: 'Do it again', other: 'नेपाली', not: 'This is not a diagnosis.',
    about: (a) => `About ${a}`, better: (a) => `${a} or better`, worse: 'Below 6/60',
    range: (a, b) => `Could be ${a} to ${b}`,
    normal: '6/6 is normal sight. A bigger second number means weaker sight.',
    far: 'This is a near test. It does not measure glasses power, and it can miss blurry far sight.',
    toE: 'Use the E instead, no reading needed', toLetters: 'Use Nepali letters', word: 'letter',
    setup: 'Match this phone and your arm (once)', ready: 'Phone and arm are matched',
    card: 'Hold a bank card upright on the box. Make the box as wide as the short side of the card.',
    arm: 'From your eye to the phone, arm stretched', cm: 'cm', save: 'It matches',
  },
}

const LINES = [60, 36, 24, 18, 12, 9, 6]
const line = (sight) => LINES.reduce((a, b) => (Math.abs(Math.log(b / toSnellen(sight))) < Math.abs(Math.log(a / toSnellen(sight))) ? b : a))
const digits = (v, lang) => (lang === 'ne' ? String(v).replace(/\d/g, (d) => '०१२३४५६७८९'[d]) : String(v))
const kind = (r) => (!r ? 'stopped' : !r.pass ? 'refer' : line(r.sight) > 18 ? 'big' : 'small')
const debug = new URLSearchParams(location.search).has('debug')

// one E for each chart line, dark if this eye could read it
function Seen({ r, kindOf }) {
  const to = r.limit === 'worse' ? 99 : line(r.sight)
  return (
    <div className="flex items-end gap-3.5" aria-hidden="true">
      {LINES.map((n, i) => {
        const letter = kindOf === 'e' ? { w: 5, d: 'M0 0H5V1H1V2H5V3H1V4H5V5H0Z' } : Object.values(LETTERS)[i]
        return (
          <svg key={n} height={[38, 31, 25, 20, 16, 13, 10][i]} viewBox={`0 0 ${letter.w} ${kindOf === 'e' ? 5 : 1000}`}>
            <path d={letter.d} fill={n >= to ? '#2A1420' : '#E3D5CC'} />
          </svg>
        )
      })}
    </div>
  )
}

function Sight({ r, u, lang }) {
  const name = (v) => digits(`6/${line(v)}`, lang)
  if (r.limit === 'worse') return <p className="text-[19px] font-semibold">{u.worse}</p>
  if (r.limit === 'better') return <p className="text-[19px] font-semibold">{u.better(name(r.sight))}</p>
  const [a, b] = [name(r.sight - 1.64 * r.sd), name(r.sight + 1.64 * r.sd)]
  return <p className="text-[19px] font-semibold">{u.about(name(r.sight))}{a !== b && <span className="font-normal text-ink-soft"> · {u.range(a, b)}</span>}</p>
}

// once per phone: real pixel size from a bank card, and this person's arm length
function Setup({ u, lang, onDone }) {
  const [px, setPx] = useState(() => Math.round(load().pxPerMm * CARD_MM))
  const [cm, setCm] = useState(() => load().cm)
  const small = 'min-h-14 rounded-2xl border-2 border-brand bg-brand-light text-[26px] font-bold text-brand'
  return (
    <section className="flex flex-1 flex-col justify-between gap-4 p-5">
      <p className="text-[19px] font-semibold leading-snug">{u.card}</p>
      <div className="-mx-5 flex justify-center overflow-hidden">
        <div style={{ width: px, flexShrink: 0 }} className="h-44 bg-brand" />
      </div>
      <input type="range" min="180" max="420" value={px} onChange={(e) => setPx(+e.target.value)} aria-label={u.card} className="h-10 w-full accent-brand" />
      <div className="grid grid-cols-2 gap-3">
        <button type="button" className={small} onClick={() => setPx(px - 1)}>−</button>
        <button type="button" className={small} onClick={() => setPx(px + 1)}>+</button>
      </div>
      <p className="text-[19px] font-semibold">{u.arm}</p>
      <div className="grid grid-cols-3 items-center gap-3 text-center">
        <button type="button" className={small} onClick={() => setCm(Math.max(35, cm - 1))}>−</button>
        <b className="text-[24px]">{digits(cm, lang)} {u.cm}</b>
        <button type="button" className={small} onClick={() => setCm(Math.min(90, cm + 1))}>+</button>
      </div>
      <button type="button" onClick={() => { save({ pxPerMm: px / CARD_MM, cm }); onDone() }}
        className="min-h-[64px] rounded-[20px] bg-brand text-[22px] font-bold text-white">{u.save}</button>
    </section>
  )
}

function Result({ out, u, lang, kindOf, onAgain }) {
  const say = (s) => (kindOf === 'e' ? s : s.replace('E', u.word))
  const kinds = [kind(out.right.result), kind(out.left.result)]
  const worst = ['refer', 'stopped', 'big', 'small'].find((k) => kinds.includes(k))
  const [title, body] = u.head[worst]
  const Icon = worst === 'refer' || worst === 'big' ? AlertTriangle : Info
  return (
    <section className="flex flex-1 flex-col">
      <div data-head={worst} className={`flex flex-col gap-2 px-5 pb-5 pt-6 ${worst === 'refer' ? 'bg-gold' : 'border-b-[3px] border-ink bg-white'}`}>
        <Icon className="h-12 w-12" strokeWidth={2.2} aria-hidden="true" />
        <h1 className="text-[31px] font-bold leading-[1.2]">{say(title)}</h1>
        <p className="text-[19px] font-medium leading-[1.4]">{say(body)}</p>
      </div>
      <div className="flex flex-1 flex-col gap-4 px-5 py-4">
        {['right', 'left'].map((k, i) => (
          <div key={k} data-eye={k} className="flex flex-col gap-2 border-b-[1.5px] border-[#DCC9C0] pb-4">
            <p className="text-[18px] text-ink-soft">{TEXT[lang].eye[k]}</p>
            <p className="text-[22px] font-bold leading-snug">{say(u.eye[kinds[i]])}</p>
            {out[k].result && <><Seen r={out[k].result} kindOf={kindOf} /><Sight r={out[k].result} u={u} lang={lang} /></>}
            {debug && <p className="text-[16px] text-ink-soft">{out[k].result ? `logMAR ${out[k].result.sight.toFixed(2)} ± ${out[k].result.sd.toFixed(2)}` : '-'}, {out[k].n} answers</p>}
          </div>
        ))}
        {kinds.some((k) => k !== 'stopped') && <p className="text-[17px] text-ink-soft">{u.normal}</p>}
        <p className="text-[17px] font-semibold">{u.far}</p>
        <p className="mt-auto text-[19px] font-bold">{u.not}</p>
        <button type="button" onClick={onAgain}
          className="min-h-[64px] rounded-[20px] bg-brand text-[22px] font-bold text-white active:bg-brand-dark">{u.again}</button>
      </div>
    </section>
  )
}

function Page() {
  const [lang, setLang] = useState('ne')
  const [eye, setEye] = useState('right')
  const [out, setOut] = useState({})
  const [setup, setSetup] = useState(false)
  const [kindOf, setKindOf] = useState('letters')
  const u = UI[lang]
  const finish = (result, answers) => {
    setOut((o) => ({ ...o, [eye]: { result, n: answers.length } }))
    setEye(eye === 'right' ? 'left' : null)
  }
  return (
    <main className="mx-auto flex min-h-dvh w-full max-w-[420px] flex-col bg-paper text-ink">
      {setup
        ? <Setup u={u} lang={lang} onDone={() => setSetup(false)} />
        : eye
        ? <QuickE key={eye + kindOf} eye={eye} kind={kindOf} lang={lang} onDone={finish}>
            {eye === 'right' && <button type="button" onClick={() => setKindOf(kindOf === 'e' ? 'letters' : 'e')} className="min-h-11 text-[17px] font-bold text-brand underline">{kindOf === 'e' ? u.toLetters : u.toE}</button>}
            {eye === 'right' && <button type="button" onClick={() => setSetup(true)} className="min-h-11 text-[17px] font-bold text-brand underline">{load().matched ? u.ready : u.setup}</button>}
          </QuickE>
        : <Result kindOf={kindOf} out={out} u={UI[lang]} lang={lang} onAgain={() => { setOut({}); setEye('right') }} />}
      <button type="button" onClick={() => setLang(lang === 'ne' ? 'en' : 'ne')}
        className="self-center py-2 text-[16px] font-bold text-brand">{UI[lang].other}</button>
    </main>
  )
}
createRoot(document.getElementById('root')).render(<Page />)
