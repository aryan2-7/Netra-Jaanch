import { HOSPITALS } from '../data/hospitals.js';
import { DISTRICTS } from '../data/districts.js';

const rad = Math.PI / 180;

// Everywhere in Nepal the nearest one is closer than this, also with emergency eye care. Further away means
// the position is wrong or the person is in another country.
const TOO_FAR_KM = 300;

/** Straight line in km. Only for sorting: never show it, hill roads are much longer. */
function km(a, b) {
  const h =
    Math.sin(((b.lat - a.lat) * rad) / 2) ** 2 +
    Math.cos(a.lat * rad) * Math.cos(b.lat * rad) * Math.sin(((b.lng - a.lng) * rad) / 2) ** 2;
  return 12742 * Math.asin(Math.sqrt(h));
}

/**
 * The 2 nearest eye hospitals to a position { lat, lng }, nearest first.
 * Urgent people only get places with emergency eye care.
 */
export function nearestHospitals(here, urgent, hospitals = HOSPITALS) {
  if (!here) return [];
  const nearest = hospitals
    .filter((h) => !urgent || h.urgent)
    .sort((a, b) => km(here, a) - km(here, b))
    .slice(0, 2);
  return nearest.length && km(here, nearest[0]) < TOO_FAR_KM ? nearest : [];
}

/** The words for one hospital, the same on the screen and in the saved picture. */
export function hospitalText(hospital, lang) {
  const ne = lang === 'ne';
  const place = ne ? hospital.placeNe : hospital.placeEn;
  const district = DISTRICTS.find((d) => d.id === hospital.district)[ne ? 'ne' : 'en'];
  return {
    name: ne ? hospital.nameNe : hospital.nameEn,
    place: place.includes(district) ? place : `${place}, ${district}`,
    phone: hospital.checkedOn ? hospital.phone : '',
  };
}
