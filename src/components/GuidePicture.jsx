import { GUIDES } from './guidePicture.data.js';

const LAYERS = {
  photo: ['eye', 'dot1', 'dot2', 'dot3', 'phone'],
  test: ['eyes', 'dot1', 'dot2', 'dot3', 'dot4', 'dot5', 'arm', 'letter', 'sleeve', 'hand'],
};

/**
 * The moving 3D pictures on the photo page and the vision test page (motion is in guides.css).
 *   photo - the phone comes to the right distance and takes the photo
 *   test  - a hand covers one eye, the arm stretches out with the phone, the letter gets smaller
 * `mirrored` covers the other eye; the letter itself is never mirrored. `letter` is 'letters' or 'e', like the test.
 */
export function GuidePicture({ name, mirrored = false, letter = 'letters' }) {
  return (
    <div className={`gp gp-${name} ${mirrored ? 'gp-mirrored' : ''}`} style={{ aspectRatio: GUIDES[name].shape }} aria-hidden="true">
      {LAYERS[name].map((layer) => {
        const [left, top, width] = GUIDES[name][layer === 'letter' && letter === 'e' ? 'letter-e' : layer];
        return (
          <span key={layer} className={layer === 'arm' || (name === 'test' && layer === 'letter') ? 'gp-reach' : undefined} style={{ left: `${left}%`, top: `${top}%`, width: `${width}%` }}>
            <img src={`/pictures/g-${name}-${layer}${layer === 'letter' && letter === 'e' ? '-e' : ''}.webp`} alt="" draggable="false" className={`gp-${layer}`} />
          </span>
        );
      })}
    </div>
  );
}
