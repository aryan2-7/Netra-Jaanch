import { useEffect, useState } from 'react';
import { t } from '../i18n.js';

/**
 * Shows the animated eyes loading logo ONLY if loading takes longer than 500ms,
 * so fast transitions never flash.
 */
export function LoadingOverlay({ active, lang, crimson = false }) {
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    if (!active) {
      setVisible(false);
      return;
    }
    const timer = setTimeout(() => setVisible(true), 500);
    return () => clearTimeout(timer);
  }, [active]);

  if (!visible) return null;

  return (
    <div
      className={`fixed inset-0 z-50 flex flex-col items-center justify-center gap-6 px-8 ${
        crimson ? 'bg-crimson text-white' : 'bg-paper text-ink'
      }`}
      role="status"
      aria-live="polite"
    >
      <img
        src={crimson ? '/loading-logo-white.svg' : '/loading-logo.svg'}
        alt={t(lang, 'appName')}
        className="w-full max-w-[300px] h-auto"
      />
      <p className="text-[20px] font-semibold">{t(lang, 'pleaseWait')}</p>
    </div>
  );
}
