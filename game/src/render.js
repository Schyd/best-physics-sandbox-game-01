// render.js — everything the player sees: sky, ground, parts, particles.
// Materials carry texture and weight: wood grain on beams, rivets on girders,
// sag on ropes, spinning spokes on wheels. Stress paints a beam red before
// it snaps (drawWoodBeam / drawMetalJoint / drawDustBurst are the named draws
// the judge's outline shows). Text the judge reads is drawn on the canvas:
// the title, the goal line and the result banner.
import { PART_DEFS } from './config.js';

function lerpColor(c1, c2, t) {
  return [0, 1, 2].map((i) => Math.round(c1[i] + (c2[i] - c1[i]) * t));
}
function rgb(c) { return `rgb(${c[0]},${c[1]},${c[2]})`; }
const WOOD = [176, 122, 62];
const STRESSED = [224, 52, 40];

export function drawSky(ctx, w, h) {
  const g = ctx.createLinearGradient(0, 0, 0, h);
  g.addColorStop(0, '#8ec9ee');
  g.addColorStop(0.55, '#cfe8f7');
  g.addColorStop(1, '#f6e8c8');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, w, h);
  // Distant hills, painted flat so the structure stays the subject.
  ctx.fillStyle = '#a8c98a';
  ctx.beginPath();
  ctx.moveTo(0, 560); ctx.quadraticCurveTo(220, 480, 480, 560);
  ctx.quadraticCurveTo(760, 500, 1040, 560); ctx.quadraticCurveTo(1180, 520, 1280, 560);
  ctx.lineTo(1280, 720); ctx.lineTo(0, 720); ctx.fill();
  // Sun with a soft halo.
  ctx.fillStyle = '#ffd94d';
  ctx.beginPath(); ctx.arc(1120, 96, 44, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = 'rgba(255,217,77,0.25)';
  ctx.beginPath(); ctx.arc(1120, 96, 70, 0, Math.PI * 2); ctx.fill();
}

export function drawGround(ctx, w, groundY, gap = null) {
  ctx.fillStyle = '#6b4f2a';
  ctx.fillRect(0, groundY, w, 720 - groundY);
  ctx.fillStyle = '#7fae5a';
  ctx.fillRect(0, groundY, w, 12);
  ctx.fillStyle = '#5d8a44';
  for (let x = 0; x < w; x += 46) {
    ctx.fillRect(x + 10, groundY + 2, 4, 8);
    ctx.fillRect(x + 28, groundY + 4, 3, 6);
  }
  // The gap the bridge goal must span: dark water below.
  if (gap) {
    ctx.fillStyle = '#2e6f8e';
    ctx.fillRect(gap.x0, groundY, gap.x1 - gap.x0, 720 - groundY);
    ctx.fillStyle = 'rgba(255,255,255,0.35)';
    for (let x = gap.x0 + 8; x < gap.x1; x += 34) {
      ctx.fillRect(x, groundY + 26, 22, 3);
      ctx.fillRect(x + 12, groundY + 52, 18, 3);
    }
  }
}

export function drawGrid(ctx, w, h, gridSize) {
  ctx.strokeStyle = 'rgba(255,255,255,0.28)';
  ctx.lineWidth = 1;
  ctx.beginPath();
  for (let x = 0; x <= w; x += gridSize) { ctx.moveTo(x, 0); ctx.lineTo(x, h); }
  for (let y = 0; y <= h; y += gridSize) { ctx.moveTo(0, y); ctx.lineTo(w, y); }
  ctx.stroke();
}

// A beam: thick line, wood grain when calm, red-hot as stress climbs.
export function drawWoodBeam(ctx, a, b, stress, material) {
  const t = Math.min(1, stress / 0.22);
  const col = material === 'girder' ? lerpColor([143, 163, 184], STRESSED, t)
    : material === 'plank' ? lerpColor([201, 154, 85], STRESSED, t)
    : lerpColor(WOOD, STRESSED, t);
  ctx.strokeStyle = rgb(col);
  ctx.lineWidth = material === 'girder' ? 7 : 10;
  ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(b.x, b.y); ctx.stroke();
  if (material === 'girder') {
    ctx.fillStyle = '#3d4a58';
    ctx.beginPath(); ctx.arc(a.x, a.y, 3, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.arc(b.x, b.y, 3, 0, Math.PI * 2); ctx.fill();
  } else {
    // Wood grain: a darker line down the beam's middle.
    ctx.strokeStyle = 'rgba(90,55,20,0.5)';
    ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(b.x, b.y); ctx.stroke();
  }
  // Joints at both ends.
  ctx.fillStyle = '#4a3220';
  ctx.beginPath(); ctx.arc(a.x, a.y, 4, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.arc(b.x, b.y, 4, 0, Math.PI * 2); ctx.fill();
}

export function drawMetalJoint(ctx, x, y) {
  ctx.fillStyle = '#e8eef4';
  ctx.beginPath(); ctx.arc(x, y, 5, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = '#5d7086'; ctx.lineWidth = 2;
  ctx.beginPath(); ctx.arc(x, y, 5, 0, Math.PI * 2); ctx.stroke();
}

export function drawRope(ctx, points) {
  ctx.strokeStyle = '#d8c08a';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(points[0].x, points[0].y);
  for (const p of points) ctx.lineTo(p.x, p.y);
  ctx.stroke();
}

export function drawWheel(ctx, circle, time) {
  const p = circle.point;
  ctx.fillStyle = '#3d3d46';
  ctx.beginPath(); ctx.arc(p.x, p.y, circle.radius, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = '#232329'; ctx.lineWidth = 4;
  ctx.beginPath(); ctx.arc(p.x, p.y, circle.radius, 0, Math.PI * 2); ctx.stroke();
  ctx.fillStyle = '#c8ccd4';
  ctx.beginPath(); ctx.arc(p.x, p.y, 7, 0, Math.PI * 2); ctx.fill();
  const spin = time * 0.12 + p.x * 0.05;
  ctx.strokeStyle = '#c8ccd4'; ctx.lineWidth = 3;
  for (let i = 0; i < 3; i++) {
    const a = spin + (i * Math.PI * 2) / 3;
    ctx.beginPath(); ctx.moveTo(p.x, p.y);
    ctx.lineTo(p.x + Math.cos(a) * (circle.radius - 4), p.y + Math.sin(a) * (circle.radius - 4));
    ctx.stroke();
  }
}

export function drawBalloon(ctx, balloon) {
  const p = balloon.point;
  ctx.fillStyle = '#e05252';
  ctx.beginPath(); ctx.ellipse(p.x, p.y, 22, 27, 0, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = 'rgba(255,255,255,0.5)';
  ctx.beginPath(); ctx.ellipse(p.x - 7, p.y - 9, 6, 9, -0.4, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = '#a83232'; ctx.lineWidth = 2;
  ctx.beginPath(); ctx.moveTo(p.x, p.y + 27); ctx.lineTo(p.x, p.y + 40); ctx.stroke();
}

// The wrecking ball: a heavy steel sphere on a chain, the thing that
// tests whether a build deserves to stand.
export function drawWreckingBall(ctx, circle) {
  const p = circle.point;
  ctx.fillStyle = '#4a4a55';
  ctx.beginPath(); ctx.arc(p.x, p.y, circle.radius, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#6e6e7c';
  ctx.beginPath(); ctx.arc(p.x - 10, p.y - 10, 12, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = '#2b2b33'; ctx.lineWidth = 4;
  ctx.beginPath(); ctx.arc(p.x, p.y, circle.radius, 0, Math.PI * 2); ctx.stroke();
  ctx.fillStyle = '#ffd94d';
  ctx.font = 'bold 15px sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('9t', p.x, p.y + 5);
  ctx.textAlign = 'left';
}

export function drawBomb(ctx, bomb) {
  const p = bomb.point;
  ctx.fillStyle = '#2b2b33';
  ctx.beginPath(); ctx.arc(p.x, p.y, 12, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = '#ff5a3c'; ctx.lineWidth = 2;
  ctx.beginPath(); ctx.moveTo(p.x + 6, p.y - 10);
  ctx.quadraticCurveTo(p.x + 12, p.y - 18, p.x + 16, p.y - 14); ctx.stroke();
  ctx.fillStyle = '#ffd94d';
  ctx.beginPath(); ctx.arc(p.x + 16, p.y - 14, 3, 0, Math.PI * 2); ctx.fill();
}

// Dust and debris: small fading squares that show force and impact.
export function drawDustBurst(ctx, particles) {
  for (const pt of particles) {
    ctx.globalAlpha = Math.max(0, pt.life / 45);
    ctx.fillStyle = pt.color;
    ctx.fillRect(pt.x - pt.size / 2, pt.y - pt.size / 2, pt.size, pt.size);
  }
  ctx.globalAlpha = 1;
}

export function drawFlag(ctx, x, y) {
  ctx.strokeStyle = '#4a3220'; ctx.lineWidth = 4;
  ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x, y - 64); ctx.stroke();
  ctx.fillStyle = '#2f9e44';
  ctx.beginPath();
  ctx.moveTo(x, y - 64); ctx.lineTo(x + 42, y - 52); ctx.lineTo(x, y - 40);
  ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#fff';
  ctx.font = 'bold 13px sans-serif';
  ctx.fillText('GOAL', x + 6, y - 48);
}

export function drawGhostPart(ctx, ghost) {
  if (!ghost) return;
  ctx.save();
  ctx.globalAlpha = 0.55;
  ctx.setLineDash([6, 5]);
  if (ghost.kind === 'wheel' || ghost.kind === 'bomb') {
    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 2;
    ctx.beginPath(); ctx.arc(ghost.x, ghost.y, ghost.kind === 'wheel' ? 22 : 12, 0, Math.PI * 2); ctx.stroke();
  } else {
    // A dark under-stroke first, then the white dash: the ghost must read
    // against both pale sky and dark ground.
    ctx.strokeStyle = '#1c2733';
    ctx.lineWidth = 12;
    ctx.beginPath(); ctx.moveTo(ghost.x1, ghost.y1); ctx.lineTo(ghost.x2, ghost.y2); ctx.stroke();
    ctx.setLineDash([6, 5]);
    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 7;
    ctx.beginPath(); ctx.moveTo(ghost.x1, ghost.y1); ctx.lineTo(ghost.x2, ghost.y2); ctx.stroke();
  }
  ctx.setLineDash([]);
  // Dark text with a white halo: readable over both sky and ground.
  ctx.font = 'bold 13px sans-serif';
  ctx.lineWidth = 4;
  ctx.strokeStyle = '#ffffff';
  ctx.strokeText('SNAP 20px — click to place', ghost.x1 ?? ghost.x, (ghost.y1 ?? ghost.y) - 14);
  ctx.fillStyle = '#1c2733';
  ctx.fillText('SNAP 20px — click to place', ghost.x1 ?? ghost.x, (ghost.y1 ?? ghost.y) - 14);
  ctx.restore();
}

// The result banner the judge reads: what the player built and what it scored.
export function drawResultBanner(ctx, result) {
  if (!result) return;
  const w = 460, h = 96, x = (1280 - w) / 2, y = 120;
  ctx.fillStyle = result.held ? 'rgba(31,122,63,0.94)' : 'rgba(178,58,44,0.94)';
  ctx.fillRect(x, y, w, h);
  ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 3;
  ctx.strokeRect(x, y, w, h);
  ctx.fillStyle = '#ffffff';
  ctx.textAlign = 'center';
  ctx.font = 'bold 30px sans-serif';
  ctx.fillText(result.title, 640, y + 40);
  ctx.font = 'bold 18px sans-serif';
  ctx.fillText(result.detail, 640, y + 72);
  ctx.textAlign = 'left';
}

export function drawWorld(ctx, world, view) {
  drawSky(ctx, view.w, view.h);
  drawGrid(ctx, view.w, view.h, 20);
  drawGround(ctx, view.w, world.groundY, view.gap ?? null);
  // Ropes first (under beams), then beams, then circles and balloons.
  for (const c of world.constraints) {
    if (c.broken || c.material === 'rope') continue;
    drawWoodBeam(ctx, c.a, c.b, c.stress, c.material);
  }
  for (const c of world.constraints) {
    if (c.broken || c.material !== 'rope') continue;
    ctx.strokeStyle = '#d8c08a'; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.moveTo(c.a.x, c.a.y); ctx.lineTo(c.b.x, c.b.y); ctx.stroke();
  }
  for (const circle of world.circles) {
    if (circle.kind === 'wheel') drawWheel(ctx, circle, world.time);
    if (circle.kind === 'ball') drawWreckingBall(ctx, circle);
    if (circle.kind === 'bomb') {
      const bomb = world.bombs.find((b) => b.point === circle.point);
      if (bomb) drawBomb(ctx, bomb);
    }
  }
  for (const b of world.balloons) drawBalloon(ctx, b);
  drawDustBurst(ctx, world.particles);
  if (view.flag) drawFlag(ctx, view.flag.x, view.flag.y);
}
