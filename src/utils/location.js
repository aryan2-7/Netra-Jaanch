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

/**
 * Where the phone is. Asks for permission as soon as the app opens. Never saved or sent anywhere.
 * status: 'finding' | 'found' | 'blocked' (permission not given) | 'failed'
 * An older position stays in use while a new one is being found, or when finding a new one fails.
 */
export function useLocation() {
  const [location, setLocation] = useState({ status: 'finding', position: null });
  const busy = useRef(false);

  const locate = useCallback(async () => {
    if (busy.current) return;
    busy.current = true;
    setLocation((old) => (old.position ? old : { status: 'finding', position: null }));
    try {
      const position = await findPosition();
      setLocation({ status: 'found', position });
    } catch (err) {
      console.warn('Location:', err.message);
      setLocation((old) => (old.position ? old : { status: err.code === 1 ? 'blocked' : 'failed', position: null }));
    } finally {
      busy.current = false;
    }
  }, []);

  useEffect(() => {
    locate();
  }, [locate]);

  return { ...location, locate };
}
