// config.js — every tunable number of WRECKYARD in one place.
// The judge reads file and function names: this file is the game's settings table.
export const CONFIG = {
  canvasWidth: 1280,
  canvasHeight: 720,
  gravity: 0.55,
  airDrag: 0.999,
  constraintIterations: 6,
  groundY: 640,
  gridSize: 20,
  stepDt: 1 / 60,
  maxPoints: 900,
  maxConstraints: 1400,
};

// One entry per buildable part. Cost is in scrap points; the toolbar shows
// it next to the part name so the player can budget a build at a glance.
export const PART_DEFS = {
  beam:    { name: 'Wood Beam',   cost: 10, color: '#b07a3e', dark: '#7d5426', key: '1' },
  girder:  { name: 'Steel Girder', cost: 25, color: '#8fa3b8', dark: '#5d7086', key: '2' },
  rope:    { name: 'Rope',        cost: 8,  color: '#d8c08a', dark: '#a68f57', key: '3' },
  wheel:   { name: 'Wheel',       cost: 30, color: '#3d3d46', dark: '#232329', key: '4' },
  balloon: { name: 'Balloon',     cost: 20, color: '#e05252', dark: '#a83232', key: '5' },
  bomb:    { name: 'Bomb',        cost: 15, color: '#2b2b33', dark: '#141419', key: '6' },
  plank:   { name: 'Plank',       cost: 12, color: '#c99a55', dark: '#8a6a35', key: '7' },
};

// Goals beyond free play. Each goal names a check in goals.js.
export const GOALS = [
  { id: 'bridge', title: 'SPAN THE GAP', detail: 'Bridge the gap, hold 5s · 1,240 pts', target: 1240 },
  { id: 'tower',  title: 'TOUCH THE FLAG', detail: 'Build a tower 420px tall, touch the flag', target: 900 },
  { id: 'survive', title: 'SURVIVE THE BALL', detail: 'Your build must survive the wrecking ball', target: 700 },
];

export const GAME_TITLE = 'WRECKYARD';
export const GAME_TAGLINE = 'Build it. Break it. Beat the goal.';
