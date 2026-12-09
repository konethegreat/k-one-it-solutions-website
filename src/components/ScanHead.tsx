// Written by Kone Tshivhinda & Claude
// Home hero stage: posters immediately, lazily imports the scene, then lets the visitor
// drag the scan head with inertia, keys and a slow idle turn.
import { useEffect, useRef, useState, type KeyboardEvent, type PointerEvent } from 'react';
import { useReducedMotion } from 'framer-motion';
import poster from '../assets/hero/scan-head-poster.webp';
import motion from './scan-head/motion.mjs';
import type { ScanScene } from './scan-head/scene';

const { clampTilt, depthOpacity, projectPoint, rotateYawPitch, stepRotation } = motion;

const CAMERA = { cameraZ: 900, fov: 34 };
const DRAG_YAW = 0.006;
const DRAG_PITCH = 0.0035;

const chips = [
  { label: 'AI agents', x: 0, y: 196, z: 0 },
  { label: 'Web', x: 235, y: 88, z: 0 },
  { label: 'Cloud', x: 235, y: -100, z: 0 },
  { label: 'QA', x: 0, y: -200, z: 0 },
  { label: 'Sovereign AI', x: -235, y: -100, z: 0 },
  { label: 'Retrieval', x: -235, y: 88, z: 0 },
];

export default function ScanHead() {
  const stageRef = useRef<HTMLDivElement>(null);
  const mountRef = useRef<HTMLDivElement>(null);
  const chipRefs = useRef<Array<HTMLSpanElement | null>>([]);
  const sceneRef = useRef<ScanScene | null>(null);
  const stateRef = useRef({ yaw: -0.64, pitch: 0.06, yawVelocity: 0, pitchVelocity: 0, idleMs: 0 });
  const dragRef = useRef({ active: false, id: -1, x: 0, y: 0, time: 0, hover: false });
  const [ready, setReady] = useState(false);
  const [failed, setFailed] = useState(false);
  const reduced = useReducedMotion() ?? false;

  useEffect(() => {
    const mount = mountRef.current;
    const stage = stageRef.current;
    if (!mount || !stage) return;

    let disposed = false;
    let raf = 0;
    let last = 0;
    let elapsed = 0;
    let visible = true;
    let painted = false;
    const size = { width: stage.clientWidth, height: stage.clientHeight };

    const updateChips = () => {
      const chipWidth = size.width;
      const chipHeight = size.height;
      for (let i = 0; i < chips.length; i += 1) {
        const element = chipRefs.current[i];
        if (!element) continue;
        const point = rotateYawPitch(chips[i], stateRef.current.yaw, stateRef.current.pitch);
        const projected = projectPoint(point, { width: chipWidth, height: chipHeight, ...CAMERA });
        element.style.transform = `translate(-50%, -50%) translate(${projected.x}px, ${projected.y}px)`;
        const dx = Math.abs(projected.x - chipWidth / 2);
        const dy = Math.abs(projected.y - chipHeight / 2);
        const overHead = dx < chipWidth * 0.26 && dy < chipHeight * 0.32;
        element.style.opacity = overHead ? '0' : String(depthOpacity(point.z, 180, -180));
      }
    };

    const loop = (now: number) => {
      raf = requestAnimationFrame(loop);
      if (!last) last = now;
      const dt = Math.min((now - last) / 1000, 0.05);
      last = now;
      if (!visible || document.hidden) return;

      elapsed += dt;
      const drag = dragRef.current;
      if (drag.hover && !drag.active) stateRef.current.idleMs = 0;
      stateRef.current = stepRotation(stateRef.current, dt, { idleDelay: reduced ? 1e9 : 2.5 });
      const scene = sceneRef.current;
      if (!scene) return;
      scene.step(dt, elapsed, stateRef.current.yaw, stateRef.current.pitch, !reduced);
      scene.render();
      updateChips();
      if (!painted) {
        painted = true;
        setReady(true);
      }
    };

    const observer = new IntersectionObserver(
      (entries) => {
        visible = entries[0]?.isIntersecting ?? true;
      },
      { threshold: 0.05 },
    );
    observer.observe(stage);

    const resize = new ResizeObserver((entries) => {
      const box = entries[0]?.contentRect;
      if (!box) return;
      size.width = box.width;
      size.height = box.height;
    });
    resize.observe(stage);

    raf = requestAnimationFrame(loop);

    void (async () => {
      try {
        const { createScanScene } = await import('./scan-head/scene');
        if (disposed) return;
        sceneRef.current = createScanScene(mount, { onContextLost: () => setFailed(true) });
      } catch {
        setFailed(true);
      }
    })();

    return () => {
      disposed = true;
      cancelAnimationFrame(raf);
      observer.disconnect();
      resize.disconnect();
      sceneRef.current?.dispose();
      sceneRef.current = null;
    };
  }, [reduced]);

  const onPointerDown = (event: PointerEvent<HTMLDivElement>) => {
    if (event.pointerType === 'mouse') event.currentTarget.setPointerCapture(event.pointerId);
    dragRef.current = {
      active: true,
      id: event.pointerId,
      x: event.clientX,
      y: event.clientY,
      time: performance.now(),
      hover: dragRef.current.hover,
    };
    stateRef.current.idleMs = 0;
  };

  const onPointerMove = (event: PointerEvent<HTMLDivElement>) => {
    const drag = dragRef.current;
    if (!drag.active || drag.id !== event.pointerId) return;
    const dx = event.clientX - drag.x;
    const dy = event.clientY - drag.y;
    const now = performance.now();
    const dt = Math.max((now - drag.time) / 1000, 0.016);
    drag.x = event.clientX;
    drag.y = event.clientY;
    drag.time = now;
    stateRef.current.yaw += dx * DRAG_YAW;
    stateRef.current.pitch = clampTilt(stateRef.current.pitch + dy * DRAG_PITCH);
    stateRef.current.yawVelocity = Math.max(-5, Math.min(5, (dx * DRAG_YAW) / dt));
    stateRef.current.pitchVelocity = Math.max(-3, Math.min(3, (dy * DRAG_PITCH) / dt));
    stateRef.current.idleMs = 0;
  };

  const endDrag = (event: PointerEvent<HTMLDivElement>) => {
    const drag = dragRef.current;
    if (drag.id !== event.pointerId) return;
    drag.active = false;
    drag.id = -1;
    stateRef.current.idleMs = 0;
  };

  const onKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    const step = 0.26;
    if (event.key === 'ArrowLeft') stateRef.current.yaw -= step;
    else if (event.key === 'ArrowRight') stateRef.current.yaw += step;
    else if (event.key === 'ArrowUp') stateRef.current.pitch = clampTilt(stateRef.current.pitch - step * 0.45);
    else if (event.key === 'ArrowDown') stateRef.current.pitch = clampTilt(stateRef.current.pitch + step * 0.45);
    else return;
    event.preventDefault();
    stateRef.current.yawVelocity = 0;
    stateRef.current.pitchVelocity = 0;
    stateRef.current.idleMs = 0;
  };

  return (
    <div
      ref={stageRef}
      className="scan-stage relative mx-auto aspect-square w-full max-w-[600px] select-none"
      role="img"
      aria-roledescription="interactive 3D model"
      aria-label="The K-ONE head mark cut into twelve floating chrome slices inside two orbit rings. Drag left or right to rotate it, or use the arrow keys."
      tabIndex={0}
      onPointerDown={onPointerDown}
      onPointerMove={onPointerMove}
      onPointerUp={endDrag}
      onPointerCancel={endDrag}
      onPointerEnter={(event) => {
        if (event.pointerType === 'mouse') dragRef.current.hover = true;
      }}
      onPointerLeave={(event) => {
        if (event.pointerType === 'mouse') dragRef.current.hover = false;
      }}
      onKeyDown={onKeyDown}
    >
      <img
        src={poster.src}
        width={poster.width}
        height={poster.height}
        alt="K-ONE head mark rendered in glass and chrome"
        fetchPriority="high"
        decoding="async"
        className={`scan-poster absolute inset-0 h-full w-full object-contain ${ready && !failed ? 'is-hidden' : ''}`}
      />
      <div ref={mountRef} className="absolute inset-0" aria-hidden="true" />
      <div
        className={`pointer-events-none absolute inset-0 hidden transition-opacity duration-700 md:block ${ready && !failed ? 'opacity-100' : 'opacity-0'}`}
        aria-hidden="true"
      >
        {chips.map((chip, i) => (
          <span
            key={chip.label}
            ref={(element) => {
              chipRefs.current[i] = element;
            }}
            className="scan-chip absolute left-0 top-0"
          >
            {chip.label}
          </span>
        ))}
      </div>
      <p className="scan-hint absolute inset-x-0 bottom-0 text-center">
        {failed ? 'Static view' : 'Drag to rotate / 360'}
      </p>
    </div>
  );
}
