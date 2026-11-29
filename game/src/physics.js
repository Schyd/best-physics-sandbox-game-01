// physics.js — a small verlet / impulse physics world written from scratch.
// No engine, no library: points, distance constraints, circles and a wrecking ball.
// createVerletWorld builds the world; solveConstraints relaxes it; applyGravity,
// stepWorld and applyExplosion drive it. Stress on a constraint is its strain,
// which render.js paints red before the constraint snaps.
import { CONFIG } from './config.js';

// Seeded RNG (mulberry32) so staged screenshots are reproducible frame for frame.
export function createSeededRandom(seed) {
  let a = seed >>> 0;
  return function random() {
    a |= 0; a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function createVerletWorld(opts = {}) {
  return {
    gravity: opts.gravity ?? CONFIG.gravity,
    iterations: opts.iterations ?? CONFIG.constraintIterations,
    groundY: opts.groundY ?? CONFIG.groundY,
    points: [],       // {x,y,px,py,mass,fixed,kind}
    constraints: [],  // {a,b,rest,stiffness,breakStrain,material,stress,broken}
    circles: [],      // {point,radius,kind,motor} — wheels and balls ride on a point
    balloons: [],     // {point,lift}
    bombs: [],        // {point,radius,armed}
    particles: [],    // {x,y,vx,vy,life,color,size}
    time: 0,
    brokenCount: 0,
  };
}

export function addPoint(world, x, y, opts = {}) {
  const p = {
    x, y, px: x, py: y,
    mass: opts.mass ?? 1,
    fixed: !!opts.fixed,
    kind: opts.kind ?? 'free',
  };
  world.points.push(p);
  return p;
}

export function addConstraint(world, a, b, opts = {}) {
  const rest = opts.rest ?? Math.hypot(b.x - a.x, b.y - a.y);
  const c = {
    a, b, rest,
    stiffness: opts.stiffness ?? 1,
    breakStrain: opts.breakStrain ?? 0.35,
    material: opts.material ?? 'beam',
    stress: 0,
    broken: false,
  };
  world.constraints.push(c);
  return c;
}

// One verlet integration pass over every free point.
export function applyGravity(world, dt) {
  const g = world.gravity * dt * dt * 3600;
  for (const p of world.points) {
    if (p.fixed) continue;
    const vx = (p.x - p.px) * CONFIG.airDrag;
    const vy = (p.y - p.py) * CONFIG.airDrag;
    p.px = p.x; p.py = p.y;
    p.x += vx;
    p.y += vy + g * p.mass;
  }
  for (const b of world.balloons) {
    const p = b.point;
    if (p.fixed) continue;
    p.y -= b.lift * dt * dt * 3600 * 0.12;
  }
}

export function solveConstraints(world) {
  for (let iter = 0; iter < world.iterations; iter++) {
    for (const c of world.constraints) {
      if (c.broken) continue;
      const dx = c.b.x - c.a.x;
      const dy = c.b.y - c.a.y;
      const dist = Math.hypot(dx, dy) || 0.0001;
      const strain = Math.abs(dist - c.rest) / c.rest;
      c.stress = Math.max(c.stress * 0.9, strain);
      if (strain > c.breakStrain) {
        c.broken = true;
        world.brokenCount++;
        spawnDustBurst(world, (c.a.x + c.b.x) / 2, (c.a.y + c.b.y) / 2, 6, '#c9a06a');
        continue;
      }
      const diff = (dist - c.rest) / dist;
      const w1 = c.a.fixed ? 0 : 1 / c.a.mass;
      const w2 = c.b.fixed ? 0 : 1 / c.b.mass;
      const sum = w1 + w2;
      if (sum === 0) continue;
      const k = c.stiffness * 0.5;
      const ox = dx * diff * k;
      const oy = dy * diff * k;
      if (!c.a.fixed) { c.a.x += ox * (w1 / sum); c.a.y += oy * (w1 / sum); }
      if (!c.b.fixed) { c.b.x -= ox * (w2 / sum); c.b.y -= oy * (w2 / sum); }
    }
  }
}

// Ground, walls and circle bodies. Wheels roll: their point gets a spin push.
export function collideWorld(world, width) {
  for (const p of world.points) {
    if (p.fixed) continue;
    if (p.y > world.groundY) { p.y = world.groundY; p.py = p.y + (p.y - p.py) * -0.25; }
    if (p.x < 8) { p.x = 8; }
    if (p.x > width - 8) { p.x = width - 8; }
    if (p.y < 4) { p.y = 4; }
  }
  for (const c of world.circles) {
    const p = c.point;
    const floor = world.groundY - c.radius;
    if (p.y > floor) {
      p.y = floor;
      if (c.motor) { p.x += c.motor; p.px = p.x - c.motor; }
    }
    if (p.x < c.radius + 4) p.x = c.radius + 4;
    if (p.x > width - c.radius - 4) p.x = width - c.radius - 4;
  }
}

// A bomb blast: radial impulse plus dust and debris particles.
export function applyExplosion(world, x, y, radius, power) {
  for (const p of world.points) {
    if (p.fixed) continue;
    const dx = p.x - x, dy = p.y - y;
    const d = Math.hypot(dx, dy) || 1;
    if (d < radius) {
      const f = (1 - d / radius) * power;
      p.x += (dx / d) * f;
      p.y += (dy / d) * f - f * 0.4;
    }
  }
  spawnDustBurst(world, x, y, 26, '#ff9a3c');
  spawnDustBurst(world, x, y, 14, '#5a5a66');
}

export function spawnDustBurst(world, x, y, n, color) {
  for (let i = 0; i < n; i++) {
    const a = Math.random() * Math.PI * 2;
    const s = 1 + Math.random() * 3;
    world.particles.push({
      x, y, vx: Math.cos(a) * s, vy: Math.sin(a) * s - 1,
      life: 30 + Math.random() * 30, color, size: 2 + Math.random() * 4,
    });
  }
}

export function updateParticles(world) {
  for (const pt of world.particles) {
    pt.x += pt.vx; pt.y += pt.vy; pt.vy += 0.08; pt.life--;
  }
  world.particles = world.particles.filter((pt) => pt.life > 0 && pt.y < world.groundY + 30);
}

// Full fixed step: integrate, relax, collide, age particles.
export function stepWorld(world, dt, width) {
  applyGravity(world, dt);
  solveConstraints(world);
  collideWorld(world, width);
  updateParticles(world);
  world.time += dt;
}
