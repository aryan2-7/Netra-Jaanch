import { GUIDES } from './guidePicture.data.js';

const LAYERS = {
  photo: ['eye', 'dot1', 'dot2', 'dot3', 'phone'],
  test: ['eyes', 'dot1', 'dot2', 'dot3', 'phone', 'letter', 'hand'],
};

/**
 * The moving 3D pictures on the photo page and the vision test page (motion is in guides.css).
 *   photo - the phone comes to the right distance and takes the photo
 *   test  - a hand covers one eye, the other eye reads a letter that gets smaller
 * `mirrored` covers the other eye; the letter itself is never mirrored.
 */
export function GuidePicture({ name, mirrored = false }) {
  return (
    <div className={`gp gp-${name} ${mirrored ? 'gp-mirrored' : ''}`} style={{ aspectRatio: GUIDES[name].shape }} aria-hidden="true">
      {LAYERS[name].map((layer) => {
        const [left, top, width] = GUIDES[name][layer];
        return (
          <span key={layer} style={{ left: `${left}%`, top: `${top}%`, width: `${width}%` }}>
            <img src={`/pictures/g-${name}-${layer}.webp`} alt="" draggable="false" className={`gp-${layer}`} />
          </span>
        );
      })}
    </div>
  );
}
