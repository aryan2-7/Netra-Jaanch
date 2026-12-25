/**
 * Step line at the top of the pages: four balls from blurry to sharp, one more gets its colour at every step.
 * The new one comes into focus once when the page opens and then stays still, so nothing moves during the vision test.
 * Hidden from screen readers because the header text already announces "चरण २/४".
 */
const EDGES = [0, 25.7, 50, 74.3, 100]; // where each ball's part of the picture starts, in percent

export function StepLine({ current }) {
  const step = Math.max(1, Math.min(4, current));
  const part = (from, to) => ({ clipPath: `inset(0 ${100 - EDGES[to]}% 0 ${EDGES[from]}%)` });

  return (
    <div className="sl" aria-hidden="true">
      <img src="/pictures/steps-empty.webp" alt="" draggable="false" style={part(step - 1, 4)} />
      {step > 1 && (
        <img src="/pictures/steps-full.webp" alt="" draggable="false" style={part(0, step - 1)} />
      )}
      <img src="/pictures/steps-full.webp" alt="" draggable="false" className="sl-new" style={part(step - 1, step)} />
    </div>
  );
}
