import { LAYERS, EYE_LIFT } from './questionPicture.data.js';

function Layer({ name, lift = 0, className }) {
  const [left, top, width] = LAYERS[name];
  return (
    <img
      src={`/pictures/q-${name}.webp`}
      alt=""
      draggable="false"
      className={className}
      style={{ left: `${left}%`, top: `${top - lift}%`, width: `${width}%` }}
    />
  );
}

/**
 * The moving 3D picture above a safety question (motion is in questions.css).
 *   pain             - three bolts strike the eye and it flinches
 *   suddenVisionLoss - a curtain drops over the eye
 */
export function QuestionPicture({ name }) {
  if (name === 'pain') {
    return (
      <div className="qp" aria-hidden="true">
        <Layer name="eye" className="qp-flinch" />
        <Layer name="bolt1" className="qp-bolt1" />
        <Layer name="bolt2" className="qp-bolt2" />
        <Layer name="bolt3" className="qp-bolt3" />
      </div>
    );
  }
  return (
    <div className="qp" aria-hidden="true">
      <Layer name="eye" lift={EYE_LIFT} />
      <div className="qp-window">
        <div className="qp-slide">
          <Layer name="curtain" />
        </div>
      </div>
      <Layer name="rod" />
    </div>
  );
}
