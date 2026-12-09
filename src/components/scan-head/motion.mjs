// Written by Kone Tshivhinda & Claude
// Pure interaction math for the home hero scan head, kept out of three.js so it can be tested.

/**
 * @typedef {{ yaw: number, pitch: number, yawVelocity: number, pitchVelocity: number, idleMs: number }} RotationState
 * @typedef {{ x: number, y: number, z: number }} Point3
 * @typedef {{ width: number, height: number, fov?: number, cameraZ?: number }} Stage
 */

export const TILT_LIMIT = 0.314;

/**
 * @param {number} value
 * @param {number} [limit]
 * @returns {number}
 */
export function clampTilt(value, limit = TILT_LIMIT) {
  return Math.max(-limit, Math.min(limit, value));
}

/**
 * @param {RotationState} state
 * @param {number} dt seconds
 * @param {{ damping?: number, idleDelay?: number, idleSpeed?: number, epsilon?: number, limit?: number }} [options]
 * @returns {RotationState}
 */
export function stepRotation(state, dt, options = {}) {
  const damping = options.damping ?? 2.2;
  const idleDelay = options.idleDelay ?? 2.5;
  const idleSpeed = options.idleSpeed ?? 0.06;
  const epsilon = options.epsilon ?? 0.01;
  const limit = options.limit ?? TILT_LIMIT;

  const decay = Math.exp(-damping * dt);
  let yaw = state.yaw + state.yawVelocity * dt;
  const pitch = clampTilt(state.pitch + state.pitchVelocity * dt, limit);
  let yawVelocity = state.yawVelocity * decay;
  let pitchVelocity = state.pitchVelocity * decay;
  if (Math.abs(yawVelocity) < epsilon) yawVelocity = 0;
  if (Math.abs(pitchVelocity) < epsilon) pitchVelocity = 0;

  const idleMs = state.idleMs + dt;
  const settled = yawVelocity === 0 && pitchVelocity === 0;
  if (settled && idleMs >= idleDelay) yaw += idleSpeed * dt;

  return { yaw, pitch, yawVelocity, pitchVelocity, idleMs };
}

/**
 * Rotates a point by yaw around Y, then pitch around X.
 * @param {Point3} point
 * @param {number} yaw
 * @param {number} pitch
 * @returns {Point3}
 */
export function rotateYawPitch(point, yaw, pitch) {
  const cosY = Math.cos(yaw);
  const sinY = Math.sin(yaw);
  const x = point.x * cosY + point.z * sinY;
  const z = -point.x * sinY + point.z * cosY;
  const cosP = Math.cos(pitch);
  const sinP = Math.sin(pitch);
  return { x, y: point.y * cosP - z * sinP, z: point.y * sinP + z * cosP };
}

/**
 * Projects a world point to stage pixels. The camera sits at plus cameraZ looking at the origin.
 * @param {Point3} point
 * @param {Stage} stage
 * @returns {{ x: number, y: number, scale: number, depth: number }}
 */
export function projectPoint(point, stage) {
  const fov = stage.fov ?? 32;
  const cameraZ = stage.cameraZ ?? 720;
  const depth = cameraZ - point.z;
  const focal = stage.height / 2 / Math.tan((fov * Math.PI) / 360);
  const scale = focal / depth;
  return { x: stage.width / 2 + point.x * scale, y: stage.height / 2 - point.y * scale, scale, depth };
}

/**
 * Maps depth to chip opacity: 1 at the nearest z, 0.4 at the farthest.
 * @param {number} z
 * @param {number} near
 * @param {number} far
 * @returns {number}
 */
export function depthOpacity(z, near, far) {
  const t = Math.max(0, Math.min(1, (far - z) / (far - near)));
  return 0.4 + 0.6 * t;
}

export default { TILT_LIMIT, clampTilt, stepRotation, rotateYawPitch, projectPoint, depthOpacity };
