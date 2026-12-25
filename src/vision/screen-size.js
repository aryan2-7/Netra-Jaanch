/**
 * Browsers do not know how big a pixel really is, so we measure it once
 * against a bank card and remember it on this phone.
 */

// Every bank card is 85.6 x 54 mm. We use the short side because most
// phones are narrower than 85.6 mm.
export const CARD_SHORT_SIDE_MM = 54;  // short side of the card, in mm

const STORAGE_KEY = 'netra-px-per-mm';  // the name it is saved under

// Zooming the page changes these, and then the old measurement is wrong.
const screenId = () => `${window.screen.width}x${window.devicePixelRatio}`;  // identifies this screen and zoom

// Reads the saved size. null means the card must be matched again.
export function loadPxPerMm() {
  try {
    const saved = JSON.parse(localStorage.getItem(STORAGE_KEY));  // get it from the phone
    return saved?.screen === screenId() && saved.pxPerMm > 0 ? saved.pxPerMm : null;  // same screen and a valid number: use it
  } catch {
    return null;  // could not read it: match the card again
  }
}

// Saves how many pixels make 1 mm.
export function savePxPerMm(pxPerMm) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify({ screen: screenId(), pxPerMm }));  // store it on this phone
  } catch {
    // Private browsing can block storage. The card step just shows again next time.
  }
}
