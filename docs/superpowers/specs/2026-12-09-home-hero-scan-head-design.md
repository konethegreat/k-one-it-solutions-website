# Home hero: rotatable scan head

Date: 2026-12-09
Status: superseded the same day by the static README render hero after owner review
Owner: Kone Tshivhinda

Superseded: the three.js sculpture shipped, then the owner asked for the original README render instead. The
interactive version and its dependency were removed. This document stays as a record of the approach and its
measurements, not as a description of the current site.

## Purpose

The org profile at github.com/K-ONE-IT-SOLUTIONS opens with a dark hero and a 3D glass head. The site opens with a
light hero and a flat SVG system map. This replaces the site hero with a full-bleed ink band and a genuine WebGL
sculpture: the head profile rebuilt as 12 glass-chrome slices that the visitor can drag to rotate. The sculpture is
the brand in motion and the hook; the copy and the proof sections below stay intact.

## Goals

- A dark, cinematic opening band that matches the profile without making the rest of the paper site feel wrong.
- True rotation: pointer drag with inertia, keyboard support, idle auto-spin, reduced-motion respect.
- The six service tracks stay visible in the hero as projected orbit chips.
- No layout shift, no jank on mid-range phones, a readable static fallback everywhere.

## Non-goals

- Photoreal match to the AI render. The render becomes the poster and fallback, not the runtime asset.
- Reusing three.js on other pages. The dependency is lazy and home-only.
- Any change to header, footer, navigation, theme system, or sections 01 to 05 below the hero.

## Composition

The section becomes a `band-ink` surface with the existing tokens from `global.css`:
- Blueprint grid at low opacity, two slow aurora radial glows (violet, blue) and a faint pink bloom, corner ticks,
  coordinates `26.2041 S / 28.0473 E` at the top right, wordmark label at the top left.
- Desktop grid: copy column (1.05fr) and stage column (0.95fr), vertically centred, staged section min-height 660px
  and generous padding. Mobile: copy first, stage below at full width with a 360px square.
- Headline, subhead and CTAs keep today's copy. The italic line uses a violet to cyan gradient; the primary button is
  lime with ink text; the secondary is an ink ghost. The meta row (founder-led, remote and on site, available) stays.
- A mono hint under the stage: `Drag to rotate / 360`. A hairline and the cream proof strip follow, unchanged.

## Sculpture

- Geometry is generated once at mount, no external model files. A left-facing head profile Shape (forehead, nose,
  lips, chin, neck, skull) is extruded into 12 slices. Each slice: depth 5, bevel 1.2, spaced 10 units along z.
- Materials: `MeshPhysicalMaterial` with env map from `RoomEnvironment` through `PMREMGenerator`, metalness 0.85,
  roughness 0.2, clearcoat 1, iridescence 0.55. Palette: ice blue base, violet iridescence, a few emissive lime
  accent faces. Slice edges get additive violet `LineSegments`.
- Around the stack: about 30 extruded circuit bars in three depth layers with emissive lime and cyan tips, two thin
  dashed orbit rings on different tilts with two travelling satellite spheres, and a lime core point light plus an
  additive sprite. The three bar layers rotate at 0.85x, 1x and 1.15x of the main yaw to create parallax.
- Service chips: AI agents, Web, Cloud, QA, Sovereign AI, Retrieval, anchored to points on the outer ring. Rendered
  as absolutely positioned HTML inside the stage, updated from projected 3D coordinates, opacity falling with depth,
  hidden below 768px.
- Camera: perspective 32 degrees, z about 720, slight downward look. Stage background transparent over the CSS
  aurora. DPR capped at 1.75. No shadows, no postprocessing.

## Interaction

- Pointer drag: horizontal maps to yaw, vertical to tilt clamped to plus or minus 18 degrees. The pointer is captured;
  release carries velocity with exponential damping.
- Idle: after 2.5 seconds without interaction, yaw auto-advances at 0.06 rad/s. Hovering or focusing pauses it.
- Touch: `touch-action: pan-y` on the stage so vertical scroll always wins; horizontal drags rotate.
- Keyboard: the stage is focusable, labelled, and arrow keys rotate in 15 degree steps.
- Reduced motion: no auto-spin, no breathing, static three-quarter pose, drag still allowed because it is user
  initiated. `prefers-reduced-motion` is re-read live.
- Loop pauses when the stage leaves the viewport or the tab is hidden.

## Performance and fallback

- `three` is dynamically imported inside the island, so it becomes its own chunk. Estimated 160KB gzipped, home only.
- A sharp-converted WebP of the 3D render is the poster, shown until the first frame renders and permanently if WebGL
  is unavailable or the import fails. The poster is also the no-JS image and carries the alt text.
- Total added DOM is the canvas, an overlay for six chips, and the poster. No layout shift: the stage reserves its
  square through CSS aspect ratio.

## File changes

- `src/components/scan-head/motion.mjs`: pure yaw, tilt, inertia, projection and fade math, JSDoc-typed for the island.
- `src/components/scan-head/scene.ts`: three scene factory (geometry, materials, rings, bars, lights, resize, step).
- `src/components/ScanHead.tsx`: React island with lifecycle, pointer and keyboard handling, chip projection,
  visibility pausing, fallback.
- `src/pages/index.astro`: new hero markup, poster import, replace `SystemMap` with `ScanHead`.
- `src/components/SystemMap.tsx`: deleted, the home page is its only consumer.
- `src/assets/hero/scan-head-poster.webp`: generated from the 3D render with sharp.
- `package.json`: add `three`, `@types/three`.
- `tests/scan-head-motion.test.mjs`: node:test coverage for the pure math.
- `README.md`: describe the hero and the 3D dependency.

## Verification

- `npm test` green, including the new motion tests and the existing dist guards.
- `npm run build` green with `astro check`.
- Browser: dev server, desktop 1440 and 860 widths, mobile 390x844, light and dark themes, reduced motion emulation.
  A scripted drag must change the yaw, the chips must follow, and the poster must not flash after first paint.
- No em dash or en dash in any touched file. No placeholder markers. PR opened and squash merged after CI. Live site
  checked after Cloudflare deploys.

## Risks

- The procedural profile is stylized, not a replica of the render. Accepted: it reads as the same identity and gains
  real depth.
- Glass materials without transmission can look flat under weak lighting. Mitigated with the env map, edge glow and
  core light; the poster remains the safe visual.
- Adding three grows the home bundle. Mitigated by lazy import and a hard performance budget above.
