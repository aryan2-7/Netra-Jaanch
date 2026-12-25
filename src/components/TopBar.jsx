import { ChevronLeft } from 'lucide-react';
import { AudioButton } from './AudioButton.jsx';
import { VesselStepLine } from './VesselStepLine.jsx';
import { t } from '../i18n.js';

/**
 * Blueprint TopBar.
 * Supports light paper header, transparent overlay (for Result gold/white header),
 * and inverted mode (for Urgent Red and Dark Camera screens).
 */
export function TopBar({
  lang,
  title = '',
  audioKey = null,
  showBack = false,
  onBack,
  showVessel = false,
  vesselStep = 0,
  inverted = false,
  isStart = false,
  onToggleLang,
  className = '',
}) {
  return (
    <div className={`no-print flex-none ${className}`}>
      <header className="flex items-center gap-2 px-5 pt-3 pb-2 min-h-[68px]">
        {isStart ? (
          <img
            src="/full-name.svg"
            alt={t(lang, 'appName')}
            className="h-[46px] w-auto mr-auto select-none"
          />
        ) : (
          <>
            {showBack && (
              <button
                type="button"
                onClick={onBack}
                aria-label={t(lang, 'back')}
                className={`w-12 h-12 -ml-3.5 grid place-items-center rounded-xl shrink-0 ${
                  inverted
                    ? 'text-white active:bg-white/15'
                    : 'text-ink active:bg-ink/10'
                }`}
              >
                <ChevronLeft className="w-8 h-8" strokeWidth={2.3} />
              </button>
            )}
            {title && (
              <span
                className={`font-semibold text-[19px] leading-snug -ml-1 ${
                  inverted ? 'text-white' : 'text-ink'
                }`}
              >
                {title}
              </span>
            )}
          </>
        )}

        <div className="ml-auto flex items-center gap-2 shrink-0">
          {isStart ? (
            <button
              type="button"
              onClick={onToggleLang}
              className="inline-flex items-center justify-center min-h-12 px-4 rounded-full bg-brand-light text-brand font-bold text-[18px] active:bg-brand active:text-white"
            >
              {t(lang, 'langSwitch')}
            </button>
          ) : (
            audioKey && (
              <AudioButton audioKey={audioKey} lang={lang} inverted={inverted} />
            )
          )}
        </div>
      </header>

      {showVessel && <VesselStepLine current={vesselStep} total={4} />}
    </div>
  );
}
