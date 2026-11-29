const TURN = Math.PI * 2;
export const DIAL_RADIUS = 171;
export const ANGLE_PER_STEP = Math.PI / 12;

export function beginDial(angle, score, step, allowNegative) {
  return {angle, rotation:0, startScore:score, step, allowNegative, score, delta:0};
}

export function moveDial(gesture, angle) {
  // Unwrap the pointer angle so crossing the top and making multiple turns are continuous.
  let difference = angle - gesture.angle;
  if (difference > Math.PI) difference -= TURN;
  if (difference < -Math.PI) difference += TURN;
  gesture.rotation += difference;
  // After a manually negative score reaches zero, the same drag must also stop there.
  const floor=gesture.score>=0?0:gesture.startScore;
  const minimumRotation=-Math.ceil((gesture.startScore-floor)/gesture.step)*ANGLE_PER_STEP;
  gesture.rotation=Math.max(minimumRotation,gesture.rotation);
  gesture.angle = angle;
  const steps = Math.sign(gesture.rotation) * Math.floor((Math.abs(gesture.rotation) + 1e-9) / ANGLE_PER_STEP);
  const requested = gesture.startScore + steps * gesture.step;
  gesture.score = Math.min(Number.MAX_SAFE_INTEGER, Math.max(floor, requested));
  gesture.delta = gesture.score - gesture.startScore;
  return gesture;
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
