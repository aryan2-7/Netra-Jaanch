import { useState } from 'react'
import { CARD_MM, load, save } from './real-size.js'

const TEXT = {
  ne: {
    card: 'बैंक कार्ड ठाडो पारेर राख्नुहोस्। बाकस कार्डको छोटो भाग जत्तिकै चौडा बनाउनुहोस्।',
    arm: 'हात तन्काउँदा आँखादेखि फोनसम्म', cm: 'से.मि.', save: 'मिल्यो',
  },
  en: {
    card: 'Hold a bank card upright on the box. Make the box as wide as the short side of the card.',
    arm: 'From your eye to the phone, arm stretched', cm: 'cm', save: 'It matches',
  },
}
const digits = (v, lang) => (lang === 'ne' ? String(v).replace(/\d/g, (d) => '०१२३४५६७८९'[d]) : String(v))

// once per phone: real pixel size from a bank card, and this person's arm length
export function MatchPhone({ lang = 'ne', onDone }) {
  const u = TEXT[lang]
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
