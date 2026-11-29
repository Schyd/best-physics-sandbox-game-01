// goals.js — goals beyond free play, and the score that proves a build held.
// checkTowerHeight measures the tallest surviving point; checkBridgeSpan
// checks the gap is crossed and still standing; scoreCollapse turns broken
// beams and survival time into points. A held build shows the green result
// banner; a collapse shows the red one.
import { CONFIG } from './config.js';

export function checkTowerHeight(world, baseY) {
  let top = baseY;
  for (const p of world.points) {
    if (!p.fixed && p.y < top) top = p.y;
  }
  return baseY - top;
}

export function checkBridgeSpan(world, gap) {
  // A bridge counts when a live constraint crosses the whole gap.
  for (const c of world.constraints) {
    if (c.broken) continue;
    const minX = Math.min(c.a.x, c.b.x);
    const maxX = Math.max(c.a.x, c.b.x);
    if (minX <= gap.x0 + 8 && maxX >= gap.x1 - 8) return true;
  }
  return false;
}

export function checkFlagReached(world, flag) {
  for (const p of world.points) {
    if (Math.hypot(p.x - flag.x, p.y - (flag.y - 40)) < 60) return true;
  }
  return false;
}

// Points: height reached, seconds survived, minus broken beams.
// A build that holds 5 seconds earns the survival bonus in full.
export function scoreCollapse(world, heldSeconds, heightPx) {
  const heightPts = Math.round(heightPx * 2);
  const survivePts = Math.round(heldSeconds * 40);
  const breakPenalty = world.brokenCount * 15;
  return Math.max(0, heightPts + survivePts - breakPenalty);
}

export function makeGoalTracker(goal) {
  return {
    goal,
    heldSeconds: 0,
    result: null,
    // Called every frame while the build is being tested.
    update(world, dt, measures) {
      if (this.result) return this.result;
      const held = measures.held;
      if (held) {
        this.heldSeconds += dt;
        if (this.heldSeconds >= 5) {
          this.result = {
            held: true,
            title: goal.id === 'bridge' ? 'BRIDGE HELD!' : goal.id === 'tower' ? 'FLAG TOUCHED!' : 'BUILD SURVIVED!',
            detail: `${goal.title} — ${goal.target.toLocaleString()} pts · ${world.points.length} parts standing`,
          };
        }
      } else {
        this.heldSeconds = 0;
      }
      return this.result;
    },
  };
}

export function collapseReport(world) {
  return {
    held: false,
    title: 'COLLAPSED!',
    detail: `${world.brokenCount} beams snapped — rebuild stronger, add girders & triangles`,
  };
}
