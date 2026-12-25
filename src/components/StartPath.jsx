import { Lock } from 'lucide-react';
import { PLACE, FOCUS_SHAPE, SCREEN, LINE } from './startPath.data.js';
import { t } from '../i18n.js';

const at = (name) => {
  const [left, top, width] = PLACE[name];
  return { left: `${left}%`, top: `${top}%`, width: `${width}%`, maxWidth: 'none' };
};
const Picture = ({ name, className = '' }) => (
  <img src={`/pictures/${name}.webp`} alt="" draggable="false" className={className} style={at(name)} />
);

/**
 * The three steps of the check, joined by one vessel that ends in the start button.
 * Pictures are 3D (Blender); the light, the eye and the hops are CSS (src/start.css).
 */
export function StartPath({ lang }) {
  const steps = [
    { key: 'startStep1', badge: 'bg-crimson text-white', place: { left: '40.5%', top: '15.4%' } },
    { key: 'startStep2', badge: 'bg-brand text-white', place: { right: '37%', top: '41%' } },
    { key: 'startStep3', badge: 'bg-blush text-crimson ring-2 ring-inset ring-crimson', place: { left: '42%', top: '66.3%' } },
  ];
  return (
    <div className="st-stage shrink-0">
      <Picture name="start-vessel" />
      <svg viewBox="0 0 390 460" fill="none" stroke="#FDF7EF" strokeLinecap="round" aria-hidden="true">
        <path className="st-light" d={LINE} pathLength="1" strokeWidth="9" strokeOpacity="0.35" />
        <path className="st-light" d={LINE} pathLength="1" strokeWidth="4" />
      </svg>
      <Picture name="start-question" className="st-hop" />
      <Picture name="start-phone" />
      <svg viewBox="0 0 390 460" fill="none" aria-hidden="true">
        <g transform={`matrix(${SCREEN.join(' ')})`}>
          <g className="st-frame" stroke="#003893" strokeWidth="3.4" strokeLinecap="round" strokeLinejoin="round">
            <path d="M-26 -16V-26H-16M16 -26H26V-16M26 20V30H16M-16 30H-26V20" />
          </g>
          <g className="st-eye" style={{ transformOrigin: '0 2px' }}>
            <path d="M-22 2Q0 -20 22 2Q0 24 -22 2Z" fill="#FFFFFF" stroke="#BE1440" strokeWidth="3.6" strokeLinejoin="round" />
            <circle cy="2" r="8.6" fill="#BE1440" />
            <circle cx="2.8" cy="-1" r="2.7" fill="#FFFFFF" />
          </g>
        </g>
      </svg>
      <Picture name="start-ne-shadow" />
      <div className="st-block" style={{ ...at('start-ne-focus'), aspectRatio: FOCUS_SHAPE }}>
        <img src="/pictures/start-ne-focus.webp" alt="" draggable="false" className="st-focus" />
      </div>

      <ol lang={lang}>
        {steps.map(({ key, badge, place }, i) => (
          <li key={key} className="st-text absolute -translate-y-1/2 flex items-center gap-2 font-bold leading-tight text-ink whitespace-nowrap" style={place}>
            <span className={`grid place-items-center w-[1.65em] h-[1.65em] rounded-full shrink-0 ${badge}`}>{lang === 'ne' ? '१२३'[i] : i + 1}</span>
            {t(lang, key)}
          </li>
        ))}
      </ol>

      <div className="st-small absolute left-[5.2%] top-[81.5%] w-[73%] leading-[1.35] text-ink">
        <p className="flex items-start gap-2 font-semibold">
          <Lock className="w-[1.25em] h-[1.25em] shrink-0 mt-px" strokeWidth={2.3} />
          <span>{t(lang, 'consentShort')} <b className="font-bold">{t(lang, 'disclaimer')}</b></span>
        </p>
      </div>
    </div>
  );
}
