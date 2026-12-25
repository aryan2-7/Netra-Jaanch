import { t } from '../i18n.js';

/**
 * Small eye-pair diagram showing which eye is being checked.
 * You face the person, so the person's RIGHT eye is on the LEFT of the diagram.
 * Plays `nj-eye-close` / `nj-eye-open` when switching from right to left.
 */
export function EyePairIndicator({ activeEye, lang }) {
  const rightActive = activeEye === 'right';
  const leftActive = activeEye === 'left';

  return (
    <svg
      key={activeEye}
      className="block self-center flex-none"
      width="124"
      height="64"
      viewBox="0 0 124 64"
      aria-hidden="true"
    >
      {/* Person's RIGHT eye (on the left side of the diagram) */}
      <g>
        <path
          d="M5 22q25-26 50 0q-25 26-50 0z"
          fill="none"
          stroke="#5A3A46"
          strokeWidth="3"
          strokeLinejoin="round"
        />
        <circle cx="30" cy="22" r="6.5" fill="#5A3A46" />
      </g>
      <g className={rightActive ? 'nj-eye-open' : 'nj-eye-close'}>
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
        fontWeight={rightActive ? '700' : '500'}
        fill="#2A1420"
      >
        {t(lang, 'rightShort')}
      </text>

      {/* Person's LEFT eye (on the right side of the diagram) */}
      <g>
        <path
          d="M69 22q25-26 50 0q-25 26-50 0z"
          fill="none"
          stroke="#5A3A46"
          strokeWidth="3"
          strokeLinejoin="round"
        />
        <circle cx="94" cy="22" r="6.5" fill="#5A3A46" />
      </g>
      <g className={leftActive ? 'nj-eye-open' : 'nj-eye-close'}>
        <path
          d="M69 22q25-26 50 0q-25 26-50 0z"
          fill="#003893"
          stroke="#003893"
          strokeWidth="3"
          strokeLinejoin="round"
        />
        <circle cx="94" cy="22" r="6.5" fill="#FDF7EF" />
      </g>
      <text
        x="94"
        y="58"
        textAnchor="middle"
        fontSize="17"
        fontWeight={leftActive ? '700' : '500'}
        fill="#2A1420"
      >
        {t(lang, 'leftShort')}
      </text>
    </svg>
  );
}
