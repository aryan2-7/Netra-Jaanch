import { useEffect, useMemo, useRef, useState } from 'react';
import { TopBar } from '../TopBar.jsx';
import { DISTRICTS } from '../../data/districts.js';
import { evaluateScreening } from '../../result.js';
import { nearestHospitals } from '../../utils/nearestHospital.js';
import { makeSlipFile, saveSlip } from '../../utils/slipCanvas.js';
import { slipContent } from '../../utils/slipContent.js';
import { t } from '../../i18n.js';

/**
 * Screen 10 — Printable Referral Slip.
 * Black on white, one-colour `full-name-black.svg` logo, NO green, NO ticks, NO score numbers.
 */
export function SlipScreen({ state, onBack }) {
  const { lang } = state;
  const [saveMessage, setSaveMessage] = useState(null);
  // Only kept while this page is open, so the next person starts with an empty choice.
  const [district, setDistrict] = useState('');
  const slipFile = useRef(null);

  const { urgent } = evaluateScreening(state);
  const hospitals = useMemo(() => nearestHospitals(district, urgent), [district, urgent]);
  const slip = slipContent(state, hospitals);
  const districts = useMemo(
    () => [...DISTRICTS].sort((a, b) => a[lang].localeCompare(b[lang], lang)),
    [lang]
  );

  // Made before the tap: iPhones only open the share menu right when someone taps.
  useEffect(() => {
    let left = false;
    slipFile.current = null;
    makeSlipFile(state, hospitals)
      .then((file) => {
        if (!left) slipFile.current = file;
      })
      .catch(console.error);
    return () => {
      left = true;
    };
  }, [state, hospitals]);

  async function handleSaveImage() {
    try {
      const how = await saveSlip(slipFile.current ?? (await makeSlipFile(state, hospitals)));
      setSaveMessage(how === 'cancelled' ? null : { ok: true, text: t(lang, how === 'shared' ? 'slipShared' : 'slipSaved') });
    } catch (err) {
      console.error(err);
      setSaveMessage({ ok: false, text: t(lang, 'slipSaveError') });
    }
  }

  return (
    <section className="flex flex-col flex-1 min-h-dvh bg-paper">
      <TopBar
        lang={lang}
        title={t(lang, 'slipTitle')}
        audioKey="slip_instructions"
        showBack
        onBack={onBack}
      />

      <label className="no-print block px-5 pb-3 text-[18px] font-bold text-ink">
        {t(lang, 'slipDistrictAsk')}
        <select
          value={district}
          onChange={(e) => {
            setDistrict(e.target.value);
            setSaveMessage(null);
          }}
          className={`mt-1.5 block w-full min-h-[56px] rounded-2xl border-[2.5px] px-3 text-[19px] font-semibold text-ink ${
            district ? 'border-brand bg-white' : 'border-ink bg-gold/50'
          }`}
        >
          <option value="" disabled>
            {t(lang, 'slipDistrictPick')}
          </option>
          {districts.map((d) => (
            <option key={d.id} value={d.id}>
              {d[lang]}
            </option>
          ))}
        </select>
      </label>

      {/* Crisp black-on-white printable slip card */}
      <article className="print-only-card flex-1 min-h-0 overflow-y-auto bg-white mx-5 mt-1 mb-3 px-4.5 py-4 text-black shadow-[0_0_0_1.5px_#DCC9C0] flex flex-col gap-3">
        <div className="flex items-center justify-between gap-3 border-b-[3px] border-black pb-2.5">
          <img
            src="/full-name-black.svg"
            alt={t(lang, 'appName')}
            className="w-[125px] h-auto"
          />
          <p className="text-[16px] leading-[1.35] text-black text-right font-medium">
            {slip.date}
            <br />
            {slip.time}
          </p>
        </div>

        <div className="flex items-baseline justify-between gap-2">
          <h1 className="text-[23px] font-bold leading-snug text-black">{slip.title}</h1>
          {slip.fake && (
            <span className="text-[16px] font-bold border border-black px-2 py-0.5 shrink-0">
              {slip.fake}
            </span>
          )}
        </div>

        <dl className="text-[17px] leading-[1.4] space-y-2.5 text-black">
          {slip.why.text && (
            <div>
              <dt className="font-bold">{slip.why.label}</dt>
              <dd>{slip.why.text}</dd>
            </div>
          )}

          <div>
            <dt className="font-bold">{slip.questions.label}</dt>
            {slip.questions.rows.map((q) => (
              <dd key={q.key} className="flex justify-between gap-3">
                {q.text} <b>{q.answer}</b>
              </dd>
            ))}
          </div>

          <div className="grid grid-cols-2 gap-3">
            {slip.eyes.map((eye) => (
              <div key={eye.key}>
                <dt className="font-bold">{eye.label}</dt>
                <dd>{eye.photo}</dd>
                <dd>{eye.vision}</dd>
              </div>
            ))}
          </div>

          <div>
            <dt className="font-bold">{slip.next.label}</dt>
            <dd>{slip.next.text}</dd>
          </div>

          <div>
            <dt className="font-bold">{slip.hospital.label}</dt>
            {slip.hospital.list.length === 0 ? (
              <dd>{slip.hospital.none}</dd>
            ) : (
              <>
                {slip.hospital.list.map((h) => (
                  <dd key={h.key} className="pb-1">
                    {h.or}
                    <b className={h.or ? 'font-semibold' : 'text-[20px]'}>{h.name}</b>
                    <br />
                    {h.place}
                  </dd>
                ))}
                <dd className="text-[16px]">{slip.hospital.note}</dd>
              </>
            )}
          </div>
        </dl>

        <div className="mt-auto pt-2 border-t-2 border-black">
          <p className="text-[19px] font-bold text-black">{slip.disclaimer}</p>
          <p className="text-[16px] text-black">{slip.doctor}</p>
        </div>
      </article>

      {saveMessage && (
        <p className="no-print text-center text-[16px] font-semibold text-ink px-5 pt-1">
          {saveMessage.text}
        </p>
      )}

      {/* Side-by-side Print + Save buttons matching blueprint */}
      <div className="no-print nj-foot grid grid-cols-2 gap-3">
        <button
          type="button"
          onClick={() => window.print()}
          className="min-h-[64px] px-2 rounded-[20px] bg-brand-light text-brand text-[20px] font-bold active:bg-brand active:text-white"
        >
          {t(lang, 'slipPrint')}
        </button>
        <button
          type="button"
          onClick={handleSaveImage}
          className="min-h-[64px] px-2 rounded-[20px] bg-brand text-white text-[20px] font-bold active:bg-brand-dark"
        >
          {t(lang, 'slipSave')}
        </button>
      </div>
    </section>
  );
}
