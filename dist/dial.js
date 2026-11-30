const TURN = Math.PI * 2;
const ANGLE_EPSILON = 1e-9;
export const DIAL_RADIUS = 171;
export const ANGLE_PER_STEP = Math.PI / 12;

export function beginDial(angle, score, step, allowNegative) {
  return {angle, rotation:0, stopAngle:null, startScore:score, step, allowNegative, score, delta:0};
}

export function moveDial(gesture, angle) {
  // Unwrap the pointer angle so crossing the top and making multiple turns are continuous.
  const previousAngle = gesture.angle;
  let difference = angle - previousAngle;
  if (difference > Math.PI) difference -= TURN;
  if (difference < -Math.PI) difference += TURN;
  gesture.angle = angle;

  if (gesture.stopAngle !== null) {
    // Wait for the pointer to catch the stopped dot on the nearest clockwise pass.
    const gap = ((gesture.stopAngle - previousAngle) % TURN + TURN) % TURN;
    const toStop = gap > TURN - ANGLE_EPSILON ? 0 : gap;
    const pastStop = difference - toStop;
    if (difference <= 0 || pastStop < -ANGLE_EPSILON) return gesture;
    difference = pastStop > ANGLE_EPSILON ? pastStop : 0;
    gesture.stopAngle = null;
  }

  // After a manually negative score reaches zero, the same drag must also stop there.
  const floor=gesture.score>=0?0:gesture.startScore;
  const minimumRotation=-Math.ceil((gesture.startScore-floor)/gesture.step)*ANGLE_PER_STEP;
  const rotation = gesture.rotation + difference;
  if (rotation < minimumRotation) {
    gesture.stopAngle = previousAngle + (minimumRotation - gesture.rotation);
  }
  gesture.rotation = Math.max(minimumRotation, rotation);
  const steps = Math.sign(gesture.rotation) * Math.floor((Math.abs(gesture.rotation) + ANGLE_EPSILON) / ANGLE_PER_STEP);
  const requested = gesture.startScore + steps * gesture.step;
  gesture.score = Math.min(Number.MAX_SAFE_INTEGER, Math.max(floor, requested));
  gesture.delta = gesture.score - gesture.startScore;
  return gesture;
}

export function dialPosition(angle) {
  const radiusPercent = DIAL_RADIUS / 440 * 100;
  return [50 + radiusPercent * Math.cos(angle), 50 + radiusPercent * Math.sin(angle)];
}

export function dialTrail(homeAngle, rotation) {
  const span = Math.min(Math.abs(rotation), TURN);
  if (span < .001) return '';
  const brightSpan = Math.min(span, TURN / 8);
  // Fade by distance from the dot, so a short drag keeps a stronger color.
  const tailStrength = 100 - Math.round(48 * (span - brightSpan) / (TURN - TURN / 8));
  const player = 'var(--player)';
  const tail = `color-mix(in srgb, ${player} ${tailStrength}%, var(--ring))`;
  const headAngle = homeAngle + rotation;
  const clockwise = rotation > 0;
  const tailAngle = span === TURN ? headAngle - Math.sign(rotation) * span : homeAngle;
  const start = (clockwise ? tailAngle : headAngle) + Math.PI / 2;
  const stops = clockwise
    ? `${tail} 0rad, ${player} ${span - brightSpan}rad ${span}rad`
    : `${player} 0rad ${brightSpan}rad, ${tail} ${span}rad`;
  const arc = `conic-gradient(from ${start}rad, ${stops}, transparent ${span}rad)`;
  if (span === TURN) return arc;

  const [tailX, tailY] = dialPosition(tailAngle);
  const cap = `radial-gradient(circle var(--trail-cap-radius) at ${tailX}% ${tailY}%, ${tail} calc(100% - 1px), transparent 100%)`;
  return `${arc}, ${cap}`;
}

export function dialArc(start, rotation) {
  const point = angle => `${220 + DIAL_RADIUS * Math.cos(angle)} ${220 + DIAL_RADIUS * Math.sin(angle)}`;
  if (Math.abs(rotation) < .001) return '';
  const direction = rotation > 0 ? 1 : 0;
  if (Math.abs(rotation) >= TURN - .001) {
    return `M ${point(start)} A ${DIAL_RADIUS} ${DIAL_RADIUS} 0 1 ${direction} ${point(start + Math.PI)} A ${DIAL_RADIUS} ${DIAL_RADIUS} 0 1 ${direction} ${point(start)}`;
  }
  return `M ${point(start)} A ${DIAL_RADIUS} ${DIAL_RADIUS} 0 ${Math.abs(rotation) > Math.PI ? 1 : 0} ${direction} ${point(start + rotation)}`;
}
