/**
 * Blueprint crimson branching blood-vessel progress bar (steps 1..4).
 * Uses clipPath transition (`nj-line`). Hidden from screen readers because
 * the header text already announces "चरण २/४".
 */
const MAIN_PATH =
  'M3 18.3L6 18.6L9 18.9L12 19.2L15 19.4L18 19.7L21 19.9L24 20.2L27 20.3L30 20.5L33 20.7L36 20.8L39 20.9L42 21.0L45 21.0L48 21.0L51 21.0L54 20.9L57 20.8L60 20.7L63 20.6L66 20.4L69 20.2L72 20.0L75 19.8L78 19.5L81 19.3L84 19.0L87 18.7L90 18.4L93 18.1L96 17.8L99 17.5L102 17.2L105 16.9L108 16.7L111 16.4L114 16.2L117 15.9L120 15.7L123 15.5L126 15.4L129 15.3L132 15.1L135 15.1L138 15.0L141 15.0L144 15.0L147 15.1L150 15.1L153 15.2L156 15.3L159 15.5L162 15.7L165 15.9L168 16.1L171 16.3L174 16.6L177 16.9L180 17.2L183 17.5L186 17.8L189 18.1L192 18.3L195 18.6L198 18.9L201 19.2L204 19.5L207 19.7L210 20.0L213 20.2L216 20.4L219 20.6L222 20.7L225 20.8L228 20.9L231 21.0L234 21.0L237 21.0L240 21.0L243 20.9L246 20.8L249 20.7L252 20.6L255 20.4L258 20.2L261 20.0L264 19.8L267 19.5L270 19.2L273 19.0L276 18.7L279 18.4L282 18.1L285 17.8L288 17.5L291 17.2L294 16.9L297 16.6L300 16.4L303 16.1L306 15.9L309 15.7L312 15.5L315 15.4L318 15.2L321 15.1';

function VesselSvg({ strokeColor, mainWidth, branchWidth, twigWidth }) {
  return (
    <svg
      className="w-full h-auto block"
      viewBox="0 0 324 36"
      fill="none"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <g stroke={strokeColor}>
        <path d="M42 21.0C54 21.95 59 30.0 75 31.0" strokeWidth={branchWidth} />
        <path d="M59 27.6C64 30.0 64 34.0 69 36.0" strokeWidth={twigWidth} />
        <path d="M120 15.7C132 14.73 137 6.7 153 5.7" strokeWidth={branchWidth} />
        <path d="M137 9.1C142 6.7 142 2.7 147 0.7" strokeWidth={twigWidth} />
        <path d="M201 19.2C213 20.21 218 28.2 234 29.2" strokeWidth={branchWidth} />
        <path d="M218 25.8C223 28.2 223 32.2 228 34.2" strokeWidth={twigWidth} />
        <path d="M279 18.4C291 17.37 296 9.4 312 8.4" strokeWidth={branchWidth} />
        <path d="M296 11.8C301 9.4 301 5.4 306 3.4" strokeWidth={twigWidth} />
      </g>
      <path d={MAIN_PATH} stroke={strokeColor} strokeWidth={mainWidth} />
    </svg>
  );
}

export function VesselStepLine({ current, total = 4 }) {
  const clamped = Math.max(0, Math.min(total, current));
  const pct = Math.round((clamped / total) * 100);

  return (
    <div className="px-[18px] pb-1 relative" aria-hidden="true">
      <div className="relative">
        <VesselSvg strokeColor="#E6CFC5" mainWidth={4.5} branchWidth={2.6} twigWidth={1.7} />
        <div
          className="absolute inset-0 nj-line"
          style={{ clipPath: `inset(-4px ${100 - pct}% -4px 0)` }}
        >
          <VesselSvg strokeColor="#BE1440" mainWidth={5.5} branchWidth={3} twigWidth={2} />
        </div>
      </div>
    </div>
  );
}
