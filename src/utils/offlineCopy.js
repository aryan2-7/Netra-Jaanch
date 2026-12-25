import { useEffect, useState } from 'react';

/**
 * Is the whole app saved on this phone, so it opens without internet?
 * 'saving' until every file is there, then 'ready'. 'failed' if the saving stopped with an error.
 * null when there is nothing to say: `npm run dev`, or a browser that cannot save apps.
 */
export function useOfflineCopy() {
  const [status, setStatus] = useState(null);

  useEffect(() => {
    if (!import.meta.env.PROD || !('serviceWorker' in navigator)) return;
    let left = false;
    const tell = (now) => !left && setStatus(now);

    async function watch() {
      const { serviceWorker } = navigator;
      // The page starts the saving itself when it has loaded (registerSW.js), so it may not be there yet.
      let saved = await serviceWorker.getRegistration();
      for (let i = 0; !saved && i < 40 && !left; i++) {
        await new Promise((done) => setTimeout(done, 250));
        saved = await serviceWorker.getRegistration();
      }
      if (!saved) return;
      if (saved.active) return tell('ready');
      tell('saving');
      const worker = saved.installing ?? saved.waiting;
      worker?.addEventListener('statechange', () => worker.state === 'redundant' && tell('failed'));
      await serviceWorker.ready;
      tell('ready');
    }
    watch().catch(console.error);

    return () => {
      left = true;
    };
  }, []);

  return status;
}
