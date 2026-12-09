// Written by Kone Tshivhinda & Claude
// Builds the home hero scan head: a head profile cut into floating slices, circuit bars,
// orbit rings with satellites and a lime core, lit by a baked room environment.
import * as THREE from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';

const SLICES = 12;
const SLICE_GAP = 12;
const CAMERA_Z = 900;
const CAMERA_FOV = 34;
const HEAD_LIFT = -12;

export interface ScanScene {
  resize(width: number, height: number): void;
  step(dt: number, time: number, yaw: number, pitch: number, animate: boolean): void;
  render(): void;
  dispose(): void;
}

interface ScanSceneOptions {
  onContextLost?: () => void;
}

const seeded = (seed: number) => () => {
  seed |= 0;
  seed = (seed + 0x6d2b79f5) | 0;
  let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
  t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
};

const headProfile = () => {
  const shape = new THREE.Shape();
  shape.moveTo(-40, -150);
  shape.quadraticCurveTo(-70, -142, -84, -116);
  shape.quadraticCurveTo(-98, -101, -97, -79);
  shape.lineTo(-106, -64);
  shape.quadraticCurveTo(-96, -58, -103, -49);
  shape.quadraticCurveTo(-120, -31, -131, -17);
  shape.quadraticCurveTo(-112, -5, -100, 11);
  shape.quadraticCurveTo(-88, 30, -90, 56);
  shape.quadraticCurveTo(-93, 101, -60, 136);
  shape.quadraticCurveTo(-20, 159, 20, 150);
  shape.quadraticCurveTo(80, 136, 105, 80);
  shape.quadraticCurveTo(121, 30, 112, -20);
  shape.quadraticCurveTo(106, -81, 70, -116);
  shape.quadraticCurveTo(50, -132, 52, -150);
  shape.closePath();

  const slot = (x1: number, x2: number, y: number, height: number) => {
    const hole = new THREE.Path();
    hole.moveTo(x1, y);
    hole.lineTo(x2, y);
    hole.lineTo(x2, y + height);
    hole.lineTo(x1, y + height);
    hole.closePath();
    shape.holes.push(hole);
  };

  slot(-58, 72, 100, 7);
  slot(-80, 90, 73, 6);
  slot(-54, 94, 46, 7);
  slot(-84, 70, 19, 6);
  slot(-58, 94, -8, 7);
  slot(-78, 62, -35, 6);
  slot(-52, 82, -62, 7);
  slot(-68, 44, -89, 6);
  slot(82, 88, -32, 64);
  slot(50, 56, 18, 62);

  return shape;
};

const glowTexture = () => {
  const size = 128;
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext('2d');
  if (!ctx) return null;
  const gradient = ctx.createRadialGradient(size / 2, size / 2, 0, size / 2, size / 2, size / 2);
  gradient.addColorStop(0, 'rgba(214, 255, 122, 0.9)');
  gradient.addColorStop(0.35, 'rgba(198, 242, 78, 0.35)');
  gradient.addColorStop(1, 'rgba(198, 242, 78, 0)');
  ctx.fillStyle = gradient;
  ctx.fillRect(0, 0, size, size);
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  return texture;
};

const ringLine = (radius: number, color: number, opacity: number) => {
  const points: THREE.Vector3[] = [];
  for (let i = 0; i <= 180; i += 1) {
    const angle = (i / 180) * Math.PI * 2;
    points.push(new THREE.Vector3(Math.cos(angle) * radius, Math.sin(angle) * radius, 0));
  }
  const geometry = new THREE.BufferGeometry().setFromPoints(points);
  const material = new THREE.LineDashedMaterial({
    color,
    transparent: true,
    opacity,
    dashSize: 7,
    gapSize: 16,
    depthWrite: false,
  });
  const line = new THREE.LineLoop(geometry, material);
  line.computeLineDistances();
  return line;
};

export const createScanScene = (mount: HTMLElement, options: ScanSceneOptions = {}): ScanScene => {
  const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: 'high-performance' });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.75));
  renderer.setClearColor(0x000000, 0);
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.05;

  const canvas = renderer.domElement;
  canvas.setAttribute('aria-hidden', 'true');
  canvas.style.display = 'block';
  canvas.style.width = '100%';
  canvas.style.height = '100%';
  mount.appendChild(canvas);

  canvas.addEventListener(
    'webglcontextlost',
    (event) => {
      event.preventDefault();
      options.onContextLost?.();
    },
    false,
  );

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(CAMERA_FOV, 1, 1, 3000);
  camera.position.set(0, 26, CAMERA_Z);
  camera.lookAt(0, 0, 0);

  const pmrem = new THREE.PMREMGenerator(renderer);
  const room = new RoomEnvironment();
  scene.environment = pmrem.fromScene(room, 0.04).texture;
  scene.environmentIntensity = 0.8;
  room.dispose();

  scene.add(new THREE.AmbientLight(0x8f9dff, 0.45));
  const key = new THREE.DirectionalLight(0xf2f5ff, 2.6);
  key.position.set(3, 4, 6);
  scene.add(key);
  const rim = new THREE.DirectionalLight(0x8b7bff, 3.1);
  rim.position.set(-4, -1, -4);
  scene.add(rim);
  const edging = new THREE.DirectionalLight(0x4de1e6, 1.2);
  edging.position.set(4, -2, -5);
  scene.add(edging);

  const root = new THREE.Group();
  scene.add(root);

  const profile = headProfile();
  const sliceGeometry = new THREE.ExtrudeGeometry(profile, {
    depth: 5,
    curveSegments: 22,
    bevelEnabled: true,
    bevelThickness: 1.2,
    bevelSize: 1.2,
    bevelSegments: 2,
  });
  sliceGeometry.translate(0, HEAD_LIFT, -2.5);

  const iceMaterial = new THREE.MeshPhysicalMaterial({
    color: 0x8a9bff,
    metalness: 1,
    roughness: 0.12,
    clearcoat: 1,
    clearcoatRoughness: 0.1,
    iridescence: 0.65,
    iridescenceIOR: 1.34,
    envMapIntensity: 1.4,
    emissive: 0x141a5e,
    emissiveIntensity: 0.4,
  });
  const violetMaterial = new THREE.MeshPhysicalMaterial({
    color: 0x5b48ff,
    metalness: 1,
    roughness: 0.16,
    clearcoat: 1,
    clearcoatRoughness: 0.12,
    iridescence: 0.5,
    iridescenceIOR: 1.3,
    envMapIntensity: 1.35,
    emissive: 0x2a1a7a,
    emissiveIntensity: 0.45,
  });
  const edgeMaterial = new THREE.LineBasicMaterial({
    color: 0x8fa2ff,
    transparent: true,
    opacity: 0.3,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
  });
  const edgeGeometry = new THREE.EdgesGeometry(sliceGeometry, 32);

  const slices: Array<{ mesh: THREE.Mesh; baseZ: number }> = [];
  for (let i = 0; i < SLICES; i += 1) {
    const mesh = new THREE.Mesh(sliceGeometry, i % 4 === 3 ? violetMaterial : iceMaterial);
    const offset = i - (SLICES - 1) / 2;
    const baseZ = offset * SLICE_GAP;
    mesh.position.z = baseZ;
    mesh.scale.setScalar(1 - Math.abs(offset) * 0.016);
    mesh.add(new THREE.LineSegments(edgeGeometry, edgeMaterial));
    root.add(mesh);
    slices.push({ mesh, baseZ });
  }

  const bars: THREE.Group[] = [];
  const random = seeded(20261209);
  const barMetal = new THREE.MeshPhysicalMaterial({ color: 0x232a4d, metalness: 0.92, roughness: 0.32, envMapIntensity: 0.8 });
  const barSteel = new THREE.MeshPhysicalMaterial({ color: 0x3c4670, metalness: 0.9, roughness: 0.24, envMapIntensity: 1 });
  const tipLime = new THREE.MeshStandardMaterial({ color: 0xc6f24e, emissive: 0xc6f24e, emissiveIntensity: 2.4 });
  const tipCyan = new THREE.MeshStandardMaterial({ color: 0x4de1e6, emissive: 0x4de1e6, emissiveIntensity: 2.2 });
  const tipBox = new THREE.BoxGeometry(1, 1, 1);

  for (let layer = 0; layer < 3; layer += 1) {
    const group = new THREE.Group();
    group.userData.factor = [0.82, 1, 1.18][layer];
    for (let i = 0; i < 12; i += 1) {
      const length = 26 + random() * 120;
      const height = 3.4 + random() * 3.4;
      const depth = 3.4 + random() * 4.4;
      let x = (random() - 0.5) * 500;
      const y = (random() - 0.5) * 290 + HEAD_LIFT;
      const z = (layer - 1) * 58 + (random() - 0.5) * 34;
      if (Math.abs(x) < 150 && Math.abs(y - HEAD_LIFT) < 150) x += (x >= 0 ? 1 : -1) * (130 + random() * 60);

      const bar = new THREE.Mesh(new THREE.BoxGeometry(length, height, depth), random() > 0.5 ? barMetal : barSteel);
      bar.position.set(x, y, z);
      if (random() > 0.72) bar.rotation.z = Math.PI / 2;
      if (random() > 0.85) bar.rotation.y = 0.4;
      group.add(bar);

      if (random() > 0.55) {
        const tip = new THREE.Mesh(tipBox, random() > 0.35 ? tipLime : tipCyan);
        const tipLength = 2.4 + random() * 2.2;
        tip.scale.set(tipLength, height * 1.05, depth * 1.05);
        tip.position.set(length / 2 + tipLength / 2, 0, 0);
        bar.add(tip);
      }
    }
    bars.push(group);
    scene.add(group);
  }

  const ringA = ringLine(245, 0x8b7bff, 0.5);
  ringA.rotation.x = 1.06;
  ringA.rotation.z = 0.1;
  const ringB = ringLine(272, 0x4de1e6, 0.26);
  ringB.rotation.x = 1.24;
  ringB.rotation.z = -0.16;
  root.add(ringA, ringB);

  const satelliteA = new THREE.Mesh(
    new THREE.SphereGeometry(4.2, 18, 18),
    new THREE.MeshStandardMaterial({ color: 0xc6f24e, emissive: 0xc6f24e, emissiveIntensity: 2.6 }),
  );
  const satelliteB = new THREE.Mesh(
    new THREE.SphereGeometry(3.2, 18, 18),
    new THREE.MeshStandardMaterial({ color: 0xff5fa2, emissive: 0xff5fa2, emissiveIntensity: 2.2 }),
  );
  ringA.add(satelliteA);
  ringB.add(satelliteB);

  const coreLight = new THREE.PointLight(0xc6f24e, 16, 520, 2);
  coreLight.position.set(0, HEAD_LIFT, -50);
  root.add(coreLight);

  const glowMap = glowTexture();
  let glow: THREE.Sprite | null = null;
  if (glowMap) {
    glow = new THREE.Sprite(
      new THREE.SpriteMaterial({ map: glowMap, color: 0xc6f24e, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, opacity: 0.5 }),
    );
    glow.scale.set(190, 190, 1);
    glow.position.set(0, HEAD_LIFT, -72);
    root.add(glow);
  }

  const resize = (width: number, height: number) => {
    const safeWidth = Math.max(1, Math.round(width));
    const safeHeight = Math.max(1, Math.round(height));
    renderer.setSize(safeWidth, safeHeight, false);
    camera.aspect = safeWidth / safeHeight;
    camera.updateProjectionMatrix();
  };

  resize(mount.clientWidth, mount.clientHeight);

  const observer = new ResizeObserver((entries) => {
    const box = entries[0]?.contentRect;
    if (box) resize(box.width, box.height);
  });
  observer.observe(mount);

  const step = (dt: number, time: number, yaw: number, pitch: number, animate: boolean) => {
    root.rotation.y = yaw;
    root.rotation.x = pitch;
    for (const group of bars) {
      const factor = group.userData.factor as number;
      group.rotation.y = yaw * factor;
      group.rotation.x = pitch * 0.72;
    }
    ringA.rotation.z = 0.1 + time * 0.05;
    ringB.rotation.z = -0.16 - time * 0.035;
    const angleA = time * 0.42;
    satelliteA.position.set(Math.cos(angleA) * 245, Math.sin(angleA) * 245, 0);
    const angleB = -time * 0.3 + 2.2;
    satelliteB.position.set(Math.cos(angleB) * 272, Math.sin(angleB) * 272, 0);
    if (animate) {
      for (let i = 0; i < slices.length; i += 1) {
        const slice = slices[i];
        slice.mesh.position.z = slice.baseZ + Math.sin(time * 0.9 + i * 0.35) * 1.4;
      }
      if (glow) {
        const pulse = 190 + Math.sin(time * 0.8) * 12;
        glow.scale.set(pulse, pulse, 1);
      }
    }
  };

  const render = () => renderer.render(scene, camera);

  let disposed = false;
  const dispose = () => {
    if (disposed) return;
    disposed = true;
    observer.disconnect();
    scene.traverse((object) => {
      const mesh = object as THREE.Mesh;
      if (mesh.geometry) mesh.geometry.dispose();
      const material = (mesh as THREE.Mesh).material;
      if (Array.isArray(material)) material.forEach((entry) => entry.dispose());
      else if (material) material.dispose();
    });
    scene.environment?.dispose();
    pmrem.dispose();
    glowMap?.dispose();
    renderer.dispose();
    canvas.remove();
  };

  return { resize, step, render, dispose };
};
