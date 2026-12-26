import { useCallback, useEffect, useRef, useState } from 'react';

// A computer without GPS or wifi can be wrong by a whole city. A wrong hospital is worse than none.
const WORST_ACCURACY_M = 20000;

const ask = (options) =>
  new Promise((resolve, reject) => navigator.geolocation.getCurrentPosition(resolve, reject, options));

/** Works without internet too: then the phone uses its GPS, which can take a while. */
async function findPosition() {
  if (!navigator.geolocation) throw new Error('This browser has no location');
  let found;
  try {
    found = await ask({ enableHighAccuracy: true, timeout: 20000, maximumAge: 60000 });
  } catch (err) {
    if (err.code === 1) throw err; // not allowed, so asking again does not help
    found = await ask({ enableHighAccuracy: false, timeout: 15000, maximumAge: 600000 });
  }
  const { latitude, longitude, accuracy } = found.coords;
  if (accuracy > WORST_ACCURACY_M) throw new Error(`Location is only right within ${Math.round(accuracy)} m`);
  return { lat: latitude, lng: longitude };
}

// An iPhone refuses without asking when location is off for the browser. Only its settings can change that.
const IPHONE = /iPhone|iPad/.test(globalThis.navigator?.userAgent ?? '');
export const BLOCKED_TEXT = IPHONE ? 'locationBlockedIphone' : 'locationBlocked';

// Used in demo mode when there is no real position, so the demo always names a hospital.
export const DEMO_POSITION = { lat: 27.7066, lng: 85.3146 }; // Ratna Park, Kathmandu

/**
 * Where the phone is. Never saved or sent anywhere.
 * status: 'finding' | 'found' | 'failed'
 *   'ask': not allowed yet. Browsers can hide a question that comes without a tap, so our own window asks
 *     first and its button calls locate().
 *   'blocked': the browser or the phone said no.
 * An older position stays in use while a new one is being found, or when finding a new one fails.
 */
export function useLocation() {
  const [location, setLocation] = useState({ status: 'finding', position: null });
  const asked = useRef(0);

  const locate = useCallback(async () => {
    const mine = ++asked.current;
    setLocation((old) => (old.position ? old : { status: 'finding', position: null }));
    try {
      const position = await findPosition();
      setLocation({ status: 'found', position });
    } catch (err) {
      console.warn('Location:', err.message);
      // A question that was never answered must not undo a newer one.
      if (mine !== asked.current) return;
      setLocation((old) => (old.position ? old : { status: err.code === 1 ? 'blocked' : 'failed', position: null }));
    }
  }, []);

  /** Look again, in case the phone has moved. Does nothing until the person was asked once. */
  const refresh = useCallback(() => {
    if (asked.current) locate();
  }, [locate]);

  useEffect(() => {
    let left = false;
    let permission = null;
    const onChange = () => permission.state === 'granted' && locate(); // allowed later in the settings
    async function start() {
      permission = await navigator.permissions?.query({ name: 'geolocation' }).catch(() => null);
      if (left) return;
      permission?.addEventListener?.('change', onChange);
      if (permission?.state === 'granted') locate();
      else setLocation({ status: permission?.state === 'denied' ? 'blocked' : 'ask', position: null });
    }
    start();
    return () => {
      left = true;
      permission?.removeEventListener?.('change', onChange);
    };
  }, [locate]);

  return { ...location, locate, refresh };
}
