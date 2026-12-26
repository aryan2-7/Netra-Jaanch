import { useState } from 'react';
import { MapPin } from 'lucide-react';
import { t } from '../i18n.js';
import { BLOCKED_TEXT } from '../utils/location.js';

/** Asks for the location on the start page. The tap makes the browser show its own question. */
export function LocationAsk({ location, lang }) {
  const [closed, setClosed] = useState(false);
  const blocked = location.status === 'blocked';
  if (closed || (!blocked && location.status !== 'ask')) return null;

  return (
    <div
      role="dialog"
      aria-labelledby="location-title"
      aria-describedby="location-text"
      className="fixed z-40 bottom-0 inset-x-0 mx-auto w-full max-w-[420px] rounded-t-[28px] bg-white px-5 pt-6 pb-[max(20px,env(safe-area-inset-bottom))] text-center shadow-[0_-12px_60px_rgb(0_0_0/0.35)]"
    >
      <MapPin className="mx-auto w-12 h-12 text-crimson" strokeWidth={2} aria-hidden="true" />
      <h2 id="location-title" className="mt-2 text-[24px] leading-[1.3] font-bold text-ink text-balance">
        {t(lang, 'locationTitle')}
      </h2>
      <p id="location-text" className="mt-1.5 text-[17px] leading-[1.45] font-medium text-ink-soft text-balance">
        {t(lang, blocked ? BLOCKED_TEXT : 'locationWhy')}
      </p>
      <button
        type="button"
        onClick={location.locate}
        className="mt-4 w-full min-h-[64px] px-4 rounded-[20px] bg-brand text-white text-[21px] font-bold active:bg-brand-dark"
      >
        {t(lang, blocked ? 'locationRetry' : 'locationAllow')}
      </button>
      <button
        type="button"
        onClick={() => setClosed(true)}
        className="mt-1 w-full min-h-12 text-[18px] font-semibold text-ink-soft"
      >
        {t(lang, 'locationLater')}
      </button>
    </div>
  );
}
