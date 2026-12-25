import { t } from '../i18n.js';

/**
 * Small eye-pair diagram showing which eye is being checked.
 * Photo page: you face the person, so the person's RIGHT eye is on the LEFT of the diagram.
 * `selfView` (vision test): people test themselves, so their RIGHT eye is on the RIGHT, like in a mirror.
 * Plays `nj-eye-close` / `nj-eye-open` when switching from right to left.
 */
export function EyePairIndicator({ activeEye, lang, selfView = false }) {
  const eyes = selfView ? ['left', 'right'] : ['right', 'left']; // in the order they are drawn

  return (
    <svg
      key={activeEye}
      className="block self-center flex-none"
      width="124"
      height="64"
      viewBox="0 0 124 64"
      aria-hidden="true"
    >
      {eyes.map((eye, i) => (
        <g key={eye} transform={`translate(${i * 64} 0)`}>
          <path
            d="M5 22q25-26 50 0q-25 26-50 0z"
            fill="none"
            stroke="#5A3A46"
            strokeWidth="3"
            strokeLinejoin="round"
          />
          <circle cx="30" cy="22" r="6.5" fill="#5A3A46" />
          <g className={eye === activeEye ? 'nj-eye-open' : 'nj-eye-close'}>
            <path
              d="M5 22q25-26 50 0q-25 26-50 0z"
              fill="#003893"
              stroke="#003893"
              strokeWidth="3"
              strokeLinejoin="round"
            />
            <circle cx="30" cy="22" r="6.5" fill="#FDF7EF" />
          </g>
          <text
            x="30"
            y="58"
            textAnchor="middle"
            fontSize="17"
            fontWeight={eye === activeEye ? '700' : '500'}
            fill="#2A1420"
          >
            {t(lang, `${eye}Short`)}
          </text>
        </g>
      ))}
    </svg>
  );
}
