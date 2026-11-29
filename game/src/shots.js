// shots.js — deterministic staged scenes for the four screenshots.
// ?shot=1..4 builds one scene with a fixed seed, steps the physics a fixed
// number of times, and renders one frame. The same URL always makes the
// same picture, so every screenshot is reproducible and dense: built parts
// in motion, a structure mid-collapse or mid-flight, the toolbar, and a
// visible result of the player's construction.
import { CONFIG } from './config.js';
import { createVerletWorld, addPoint, addConstraint, stepWorld, spawnDustBurst } from './physics.js';
import { spawnTower, spawnVehicle, spawnBalloon, spawnBeam } from './parts.js';

const GAP = { x0: 520, x1: 780 };
const FLAG = { x: 1060, y: 640 };

function baseWorld() {
  const world = createVerletWorld();
  return world;
}

function stepMany(world, n) {
  for (let i = 0; i < n; i++) stepWorld(world, CONFIG.stepDt, CONFIG.canvasWidth);
}

// The wrecking ball: a heavy steel circle on a rope from a fixed crane point.
function spawnWreckingBall(world, anchorX, anchorY, ballX, ballY) {
  const anchor = addPoint(world, anchorX, anchorY, { fixed: true });
  const ball = addPoint(world, ballX, ballY, { mass: 6 });
  world.circles.push({ point: ball, radius: 34, kind: 'ball', motor: 0 });
  let prev = anchor;
  const segs = 7;
  for (let i = 1; i <= segs; i++) {
    const t = i / segs;
    const p = i === segs ? ball : addPoint(world, anchorX + (ballX - anchorX) * t, anchorY + (ballY - anchorY) * t, { mass: 0.5 });
    // The ball chain never snaps: a wrecking ball that falls off its chain
    // reads as a bug, not as physics.
    addConstraint(world, prev, p, { material: 'rope', stiffness: 1, breakStrain: 2.0 });
    prev = p;
  }
  // A starting shove so the ball is swinging in the shot.
  ball.px = ball.x + 14;
  return ball;
}

// A bridge whose ends are bolted to the banks, so it sags and stresses
// instead of falling flat: the deck holds, the middle dips, beams go red.
function spawnAnchoredBridge(world, x0, y0, segments, segLen = 62) {
  const pts = [];
  for (let i = 0; i <= segments; i++) {
    const fixed = i === 0 || i === segments;
    pts.push(addPoint(world, x0 + i * segLen, y0, { mass: 1, fixed }));
  }
  const parts = [];
  for (let i = 0; i < segments; i++) {
    parts.push({ a: pts[i], b: pts[i + 1], c: addConstraint(world, pts[i], pts[i + 1], { material: 'beam', stiffness: 1, breakStrain: 0.3 }), material: 'beam' });
  }
  return { points: pts, parts };
}

// Shot 1 — COVER: a tall tower mid-collapse, a bridge over the gap, the
// wrecking ball swinging in, dust everywhere. Toolbar + goal HUD on top.
function stageCover() {
  const world = baseWorld();
  const tower = spawnTower(world, 300, 640, 7);
  // Pre-snap two low beams on the tower's left side: the lean is real,
  // the collapse is already underway when the shutter opens.
  tower[1].c.broken = true;
  tower[6].c.broken = true;
  spawnAnchoredBridge(world, 470, 560, 5, 62);
  spawnWreckingBall(world, 950, 40, 760, 320);
  // A balloon tethered to the tower top adds colour and motion.
  spawnBalloon(world, 300, 300, tower[tower.length - 2].a);
  // Shove the tower top sideways so it leans into the collapse.
  for (const p of world.points) {
    if (p.y < 420 && !p.fixed) { p.px = p.x - 6; }
  }
  stepMany(world, 80);
  spawnDustBurst(world, 300, 520, 18, '#c9a06a');
  spawnDustBurst(world, 760, 430, 10, '#8a8a96');
  stepMany(world, 10);
  return {
    world,
    view: { w: 1280, h: 720, gap: GAP, flag: FLAG, zoom: 1, cx: 640, cy: 360 },
    hud: { goal: 'SPAN THE GAP', detail: 'Bridge the gap, hold 5s · 1,240 pts', score: 640, parts: world.points.length },
    result: null,
    ghost: null,
    caption: 'TOWER COLLAPSING — rebuild stronger!',
  };
}

// Shot 2 — the player's vehicle mid-flight over the gap: motor wheels
// spinning, balloon lifting, rope taut to the cart. The ramp is bolted
// down, so the cart launches instead of collapsing the ramp.
function stageVehicle() {
  const world = baseWorld();
  const r1 = addPoint(world, 360, 640, { fixed: true });
  const r2 = addPoint(world, 520, 540, { fixed: true });
  const r3 = addPoint(world, 520, 640, { fixed: true });
  addConstraint(world, r1, r2, { material: 'girder', stiffness: 1, breakStrain: 0.2 });
  addConstraint(world, r2, r3, { material: 'girder', stiffness: 1, breakStrain: 0.2 });
  addConstraint(world, r1, r3, { material: 'beam', stiffness: 1, breakStrain: 0.2 });
  const v = spawnVehicle(world, 400, 460);
  stepMany(world, 90);
  spawnDustBurst(world, 400, 620, 8, '#c9a06a');
  stepMany(world, 6);
  return {
    world,
    view: { w: 1280, h: 720, gap: GAP, flag: FLAG, zoom: 1, cx: 640, cy: 360 },
    hud: { goal: 'SPAN THE GAP', detail: 'Drive the cart across — wheels + balloon!', score: 820, parts: world.points.length },
    result: null,
    ghost: null,
    caption: 'CART IN FLIGHT — balloon lift engaged',
  };
}

// Shot 3 — close-up: half-built tower, ghost beam snapping to the grid,
// toolbar big in frame. The camera zooms into the build area.
function stageCloseup() {
  const world = baseWorld();
  spawnTower(world, 560, 640, 3);
  spawnBeam(world, 470, 640, 560, 594);
  spawnBeam(world, 650, 640, 560, 594);
  stepMany(world, 40);
  return {
    world,
    view: { w: 1280, h: 720, gap: GAP, flag: FLAG, zoom: 1.55, cx: 600, cy: 520 },
    hud: { goal: 'TOUCH THE FLAG', detail: 'Build a tower 420px tall — snap beams to the grid', score: 310, parts: world.points.length },
    result: null,
    ghost: { kind: 'beam', x1: 640, y1: 470, x2: 770, y2: 470 },
    caption: 'GHOST BEAM — click to place, snap 20px',
  };
}

// Shot 4 — the payoff: a triangulated bridge holding over the gap, the
// flag planted on the far bank, green score banner. Triangles do the work:
// every deck joint is braced by a girder apex above it.
function stageResult() {
  const world = baseWorld();
  const x0 = 480, y0 = 560, segs = 5, len = 60;
  const deck = [];
  for (let i = 0; i <= segs; i++) {
    const fixed = i === 0 || i === segs;
    deck.push(addPoint(world, x0 + i * len, y0, { mass: 1, fixed }));
  }
  for (let i = 0; i < segs; i++) {
    addConstraint(world, deck[i], deck[i + 1], { material: 'beam', stiffness: 1, breakStrain: 0.3 });
  }
  // Triangulation above the deck: the triangles that keep it standing.
  const apex = [];
  for (let i = 0; i < segs; i++) {
    const ax = x0 + (i + 0.5) * len;
    const ap = addPoint(world, ax, y0 - 52, { mass: 0.8 });
    apex.push(ap);
    addConstraint(world, deck[i], ap, { material: 'girder', stiffness: 1, breakStrain: 0.25 });
    addConstraint(world, deck[i + 1], ap, { material: 'girder', stiffness: 1, breakStrain: 0.25 });
  }
  for (let i = 0; i < segs - 1; i++) {
    addConstraint(world, apex[i], apex[i + 1], { material: 'girder', stiffness: 1, breakStrain: 0.25 });
  }
  stepMany(world, 200);
  return {
    world,
    view: { w: 1280, h: 720, gap: GAP, flag: FLAG, zoom: 1, cx: 640, cy: 360 },
    hud: { goal: 'SPAN THE GAP', detail: 'Bridge the gap, hold 5s · 1,240 pts', score: 1240, parts: world.points.length },
    result: { held: true, title: 'BRIDGE HELD!', detail: `SPAN THE GAP — 1,240 pts · ${world.points.length} parts standing` },
    ghost: null,
    caption: 'BRIDGE HELD — triangles beat gravity',
  };
}

export function stageShot(n) {
  switch (n) {
    case 1: return stageCover();
    case 2: return stageVehicle();
    case 3: return stageCloseup();
    case 4: return stageResult();
    default: return stageCover();
  }
}
