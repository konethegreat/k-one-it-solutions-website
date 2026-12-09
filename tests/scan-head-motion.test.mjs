// Written by Kone Tshivhinda & Claude
// Behavior of the scan head interaction math: tilt clamping, inertia, idle auto-spin,
// point rotation and screen projection.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import motion from '../src/components/scan-head/motion.mjs';

const { clampTilt, stepRotation, rotateYawPitch, projectPoint, depthOpacity } = motion;
const close = (actual, expected, epsilon = 1e-6) => assert.ok(Math.abs(actual - expected) <= epsilon, `${actual} != ${expected}`);

test('clampTilt holds the tilt inside the viewing limit', () => {
  close(clampTilt(0.5, 0.314), 0.314);
  close(clampTilt(-0.9, 0.314), -0.314);
  close(clampTilt(0.1, 0.314), 0.1);
});

test('stepRotation advances yaw from velocity and damps the velocity', () => {
  const next = stepRotation({ yaw: 0, pitch: 0, yawVelocity: 4, pitchVelocity: 0, idleMs: 0 }, 0.5);
  close(next.yaw, 2);
  close(next.yawVelocity, 4 * Math.exp(-2.2 * 0.5));
  close(next.pitch, 0);
});

test('stepRotation clamps pitch and stops tiny velocities', () => {
  const next = stepRotation({ yaw: 0, pitch: 0, yawVelocity: 0.005, pitchVelocity: 9, idleMs: 0 }, 0.5);
  close(next.pitch, 0.314);
  close(next.yawVelocity, 0);
});

test('stepRotation waits out the idle delay before auto-spinning', () => {
  const early = stepRotation({ yaw: 0, pitch: 0, yawVelocity: 0, pitchVelocity: 0, idleMs: 0 }, 1);
  close(early.yaw, 0);

  const late = stepRotation({ yaw: 0, pitch: 0, yawVelocity: 0, pitchVelocity: 0, idleMs: 2.4 }, 0.2);
  close(late.yaw, 0.012);
  close(late.idleMs, 2.6);
});

test('stepRotation does not auto-spin while momentum is still decaying', () => {
  const next = stepRotation({ yaw: 0, pitch: 0, yawVelocity: 3, pitchVelocity: 0, idleMs: 2.5 }, 0.1);
  assert.ok(next.yaw > 0);
  assert.ok(Math.abs(next.yaw - 0.01) > 1e-6);
});

test('rotateYawPitch turns the facing point with the yaw', () => {
  const yawed = rotateYawPitch({ x: 0, y: 0, z: 1 }, Math.PI / 2, 0);
  close(yawed.x, 1);
  close(yawed.z, 0);

  const pitched = rotateYawPitch({ x: 0, y: 0, z: 1 }, 0, Math.PI / 2);
  close(pitched.y, -1);
  close(pitched.z, 0);
});

test('projectPoint maps the origin to the stage centre and lifts points above it', () => {
  const stage = { width: 800, height: 800, fov: 32, cameraZ: 720 };
  const centre = projectPoint({ x: 0, y: 0, z: 0 }, stage);
  close(centre.x, 400);
  close(centre.y, 400);

  const high = projectPoint({ x: 0, y: 100, z: 0 }, stage);
  assert.ok(high.y < 400);
  const near = projectPoint({ x: 0, y: 0, z: 200 }, stage);
  assert.ok(near.scale > centre.scale);
});

test('depthOpacity fades a chip as it travels away from the camera', () => {
  assert.ok(depthOpacity(-160, -160, 160) > depthOpacity(0, -160, 160));
  assert.ok(depthOpacity(0, -160, 160) > depthOpacity(160, -160, 160));
  assert.ok(depthOpacity(400, -160, 160) >= 0.25);
});
