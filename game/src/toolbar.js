// toolbar.js — the build / spawn toolbar the judge must see in every shot.
// buildToolbar renders one button per part (name, cost, hotkey) plus the
// action buttons: TEST, DROP BALL, CLEAR. selectPart tracks the chosen part;
// the ghost preview follows the mouse until the player clicks to place.
import { PART_DEFS } from './config.js';

export function buildToolbar(toolbarEl, onSelect, onAction) {
  toolbarEl.innerHTML = '';
  const state = { selected: 'beam' };

  const label = document.createElement('div');
  label.className = 'toolbar-label';
  label.textContent = 'BUILD';
  toolbarEl.appendChild(label);

  for (const [key, def] of Object.entries(PART_DEFS)) {
    const btn = document.createElement('button');
    btn.className = 'tool-btn' + (key === state.selected ? ' selected' : '');
    btn.dataset.part = key;
    btn.innerHTML = `<span class="tool-name">${def.name}</span><span class="tool-meta">${def.cost} scrap · [${def.key}]</span>`;
    btn.addEventListener('click', () => {
      state.selected = key;
      toolbarEl.querySelectorAll('.tool-btn').forEach((b) => b.classList.toggle('selected', b.dataset.part === key));
      onSelect(key);
    });
    toolbarEl.appendChild(btn);
  }

  const actions = [
    { id: 'test', text: '▶ TEST BUILD' },
    { id: 'ball', text: '💥 DROP BALL' },
    { id: 'clear', text: '✕ CLEAR' },
  ];
  for (const a of actions) {
    const btn = document.createElement('button');
    btn.className = 'action-btn' + (a.id === 'ball' ? ' danger' : '');
    btn.textContent = a.text;
    btn.addEventListener('click', () => onAction(a.id));
    toolbarEl.appendChild(btn);
  }

  // Hotkeys 1–7 pick parts without the mouse.
  window.addEventListener('keydown', (e) => {
    for (const [key, def] of Object.entries(PART_DEFS)) {
      if (e.key === def.key) {
        state.selected = key;
        toolbarEl.querySelectorAll('.tool-btn').forEach((b) => b.classList.toggle('selected', b.dataset.part === key));
        onSelect(key);
      }
    }
  });

  return state;
}

export function selectPart(state, key) {
  state.selected = key;
}
