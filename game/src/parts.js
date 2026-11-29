// parts.js — builders that turn mouse drags (and staged scenes) into physics.
// Every part is points + constraints + an optional circle body, so the whole
// game is one verlet world. spawnBeam, spawnGirder, spawnPlank, spawnRope,
// spawnWheel, spawnBalloon and spawnBomb are the toolbar's verbs; the
// spawnTower / spawnBridge / spawnVehicle helpers stage the screenshot scenes.
import { addPoint, addConstraint } from './physics.js';

function beamBetween(world, x1, y1, x2, y2, material, opts = {}) {
  const a = addPoint(world, x1, y1, { mass: material === 'girder' ? 1.6 : 1 });
  const b = addPoint(world, x2, y2, { mass: material === 'girder' ? 1.6 : 1 });
  const c = addConstraint(world, a, b, {
    material,
    stiffness: material === 'girder' ? 1 : 0.9,
    breakStrain: material === 'girder' ? 0.22 : 0.35,
    ...opts,
  });
  return { a, b, c, material };
}

export function spawnBeam(world, x1, y1, x2, y2) {
  return beamBetween(world, x1, y1, x2, y2, 'beam');
}

export function spawnGirder(world, x1, y1, x2, y2) {
  return beamBetween(world, x1, y1, x2, y2, 'girder');
}

// A plank is a stiff rectangle: four points, four edges, two diagonals.
export function spawnPlank(world, x, y, w = 90, h = 14) {
  const p1 = addPoint(world, x, y);
  const p2 = addPoint(world, x + w, y);
  const p3 = addPoint(world, x + w, y + h);
  const p4 = addPoint(world, x, y + h);
  const edges = [[p1, p2], [p2, p3], [p3, p4], [p4, p1], [p1, p3], [p2, p4]];
  const cs = edges.map(([a, b]) => addConstraint(world, a, b, { material: 'plank', stiffness: 1, breakStrain: 0.3 }));
  return { points: [p1, p2, p3, p4], constraints: cs, material: 'plank' };
}

// A rope is a chain of short segments; it can only pull, never push.
export function spawnRope(world, x1, y1, x2, y2, segments = 8) {
  const pts = [];
  for (let i = 0; i <= segments; i++) {
    const t = i / segments;
    pts.push(addPoint(world, x1 + (x2 - x1) * t, y1 + (y2 - y1) * t, { mass: 0.4 }));
  }
  const cs = [];
  for (let i = 0; i < segments; i++) {
    cs.push(addConstraint(world, pts[i], pts[i + 1], { material: 'rope', stiffness: 1, breakStrain: 0.6 }));
  }
  return { points: pts, constraints: cs, material: 'rope' };
}

// A wheel is a circle body on one point; attach it to a frame with a constraint.
export function spawnWheel(world, x, y, radius = 22) {
  const p = addPoint(world, x, y, { mass: 2 });
  const circle = { point: p, radius, kind: 'wheel', motor: 0 };
  world.circles.push(circle);
  return { point: p, circle, material: 'wheel' };
}

// A balloon lifts its anchor point until its tether snaps or it is popped.
export function spawnBalloon(world, x, y, anchor) {
  const p = addPoint(world, x, y, { mass: 0.3 });
  const balloon = { point: p, lift: 3.5 };
  world.balloons.push(balloon);
  let tether = null;
  if (anchor) tether = addConstraint(world, p, anchor, { material: 'rope', stiffness: 0.9, breakStrain: 0.9 });
  return { point: p, balloon, tether, material: 'balloon' };
}

// A bomb waits for a click (or a hard impact) and then calls applyExplosion.
// Bombs never detonate on their own: the player chooses the moment.
export function spawnBomb(world, x, y) {
  const p = addPoint(world, x, y, { mass: 1.2 });
  const bomb = { point: p, radius: 90, armed: true };
  world.bombs.push(bomb);
  world.circles.push({ point: p, radius: 12, kind: 'bomb', motor: 0 });
  return { point: p, bomb, material: 'bomb' };
}

// Snap two nearby free points together with a joint so structures connect.
export function weldNearby(world, x, y, radius = 16) {
  let best = null; let bestD = radius;
  for (const p of world.points) {
    if (p.fixed) continue;
    const d = Math.hypot(p.x - x, p.y - y);
    if (d < bestD) { bestD = d; best = p; }
  }
  return best;
}

// --- Staged builders used by shots.js (deterministic scenes) ----------------

export function spawnTower(world, baseX, baseY, levels) {
  const parts = [];
  const w = 110;
  // The base is bolted to the ground; every level reuses the top points of
  // the level below, so the tower is one connected frame, not a loose stack.
  let bl = addPoint(world, baseX - w / 2, baseY, { fixed: true });
  let br = addPoint(world, baseX + w / 2, baseY, { fixed: true });
  let y = baseY;
  for (let lvl = 0; lvl < levels; lvl++) {
    const topY = y - 46;
    const tl = addPoint(world, baseX - w / 2 + 12, topY);
    const tr = addPoint(world, baseX + w / 2 - 12, topY);
    const a = { a: bl, b: br, c: addConstraint(world, bl, br, { material: 'beam', stiffness: 1, breakStrain: 0.3 }), material: 'beam' };
    const b = { a: bl, b: tl, c: addConstraint(world, bl, tl, { material: 'beam', stiffness: 1, breakStrain: 0.3 }), material: 'beam' };
    const c = { a: br, b: tr, c: addConstraint(world, br, tr, { material: 'beam', stiffness: 1, breakStrain: 0.3 }), material: 'beam' };
    const d = { a: tl, b: tr, c: addConstraint(world, tl, tr, { material: 'girder', stiffness: 1, breakStrain: 0.25 }), material: 'girder' };
    const x = { a: bl, b: tr, c: addConstraint(world, bl, tr, { material: 'rope', stiffness: 0.9, breakStrain: 0.5 }), material: 'rope' };
    parts.push(a, b, c, d, x);
    bl = tl; br = tr; y = topY;
  }
  return parts;
}

export function spawnBridge(world, x0, y0, segments, segLen = 64) {
  const parts = [];
  let prev = null;
  for (let i = 0; i <= segments; i++) {
    const x = x0 + i * segLen;
    const p = addPoint(world, x, y0, { mass: 1 });
    if (prev) {
      parts.push({ a: prev, b: p, c: addConstraint(world, prev, p, { material: 'beam', stiffness: 1, breakStrain: 0.3 }), material: 'beam' });
    }
    prev = p;
  }
  return parts;
}

// A little cart: plank body, two motor wheels, one balloon for lift.
export function spawnVehicle(world, x, y) {
  const body = spawnPlank(world, x, y, 110, 16);
  const w1 = spawnWheel(world, x + 22, y + 34, 20);
  const w2 = spawnWheel(world, x + 88, y + 34, 20);
  w1.circle.motor = 1.2; w2.circle.motor = 1.2;
  // Wheel links are the strongest joints on the cart: they must not snap
  // the moment the wheels bite the ground.
  addConstraint(world, body.points[0], w1.point, { material: 'girder', stiffness: 1, breakStrain: 0.8 });
  addConstraint(world, body.points[1], w2.point, { material: 'girder', stiffness: 1, breakStrain: 0.8 });
  const bal = spawnBalloon(world, x + 55, y - 70, body.points[0]);
  return { body, wheels: [w1, w2], balloon: bal };
}
