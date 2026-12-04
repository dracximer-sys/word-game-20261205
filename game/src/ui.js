// WORDSMITH — DOM renderer. The engine (game.js) owns all rules;
// this file only turns state into pixels and turns clicks/keys into
// engine calls handed in through `actions`.

import { ROUNDS } from './config.js';
import { currentWord } from './game.js';
import { sfx, isMuted, setMuted } from './audio.js';

const $ = (id) => document.getElementById(id);

const BEST_KEY = 'wordsmith-best';

export function loadBest() {
  try {
    return Number(localStorage.getItem(BEST_KEY) ?? 0) || 0;
  } catch {
    return 0;
  }
}

export function saveBest(score) {
  try {
    if (score > loadBest()) localStorage.setItem(BEST_KEY, String(score));
  } catch {
    // Storage unavailable — best score just does not persist.
  }
}

let msgTimer = null;

export function showMessage(text, kind = 'info') {
  const el = $('msg');
  if (!el) return;
  el.textContent = text;
  el.className = `msg show ${kind}`;
  if (msgTimer) clearTimeout(msgTimer);
  // In ?shot= demo mode the message is part of the screenshot: keep
  // it on screen instead of fading it after 1.8 s.
  if (new URLSearchParams(location.search).has('shot')) return;
  msgTimer = setTimeout(() => {
    el.className = 'msg';
    el.textContent = '';
  }, 1800);
}

function tileEl(letter, index, used, onClick) {
  const b = document.createElement('button');
  b.type = 'button';
  b.className = `tile${used ? ' used' : ''}`;
  b.textContent = letter;
  b.setAttribute('aria-label', `letter ${letter}`);
  b.addEventListener('click', () => {
    sfx.click();
    onClick(index);
  });
  return b;
}

function renderTargets(state) {
  const box = $('targets');
  box.innerHTML = '';
  const r = ROUNDS[state.roundIndex];
  r.targets.forEach((word) => {
    const found = state.foundTargets.includes(word);
    const row = document.createElement('div');
    row.className = `target-row${found ? ' found' : ''}`;
    const label = document.createElement('span');
    label.className = 'target-label';
    label.textContent = 'TARGET';
    row.appendChild(label);
    for (const ch of word) {
      const cell = document.createElement('span');
      cell.className = 'letter-cell';
      cell.textContent = found ? ch : '';
      row.appendChild(cell);
    }
    box.appendChild(row);
  });
}

function renderFound(state) {
  const box = $('found-list');
  box.innerHTML = '';
  const chips = [];
  for (const w of state.foundTargets) chips.push([w, 'gold']);
  for (const w of state.foundBonus) chips.push([w, 'plain']);
  if (chips.length === 0) {
    const empty = document.createElement('span');
    empty.className = 'found-empty';
    empty.textContent = 'No words yet — build one from the rack.';
    box.appendChild(empty);
  } else {
    for (const [w, kind] of chips) {
      const c = document.createElement('span');
      c.className = `chip ${kind}`;
      c.textContent = w;
      box.appendChild(c);
    }
  }
  const r = ROUNDS[state.roundIndex];
  $('found-count').textContent =
    `${state.foundTargets.length + state.foundBonus.length} words · ` +
    `${state.foundTargets.length}/3 targets`;
  void r;
}

function renderRack(state, actions) {
  const rack = $('rack');
  rack.innerHTML = '';
  state.rack.forEach((letter, i) => {
    rack.appendChild(
      tileEl(letter, i, state.current.includes(i), actions.useTile),
    );
  });
  const word = currentWord(state);
  const cw = $('current-word');
  cw.textContent = word || ' ';
  cw.classList.toggle('empty', word.length === 0);
}

function renderHud(state) {
  const r = ROUNDS[state.roundIndex];
  $('hud-round').textContent =
    `Round ${state.roundIndex + 1}/6 · ${r.name}`;
  $('hud-score').textContent = String(state.score);
  const streak = $('hud-streak');
  streak.textContent = state.streak >= 2 ? `🔥 ${state.streak} streak` : '';
  streak.classList.toggle('hot', state.streak >= 3);
  const hintBtn = $('btn-hint');
  hintBtn.textContent = `Hint −25`;
  hintBtn.disabled = state.foundTargets.length >= r.targets.length;
  const hb = $('hint-box');
  if (state.hint) {
    hb.textContent =
      `Hint: a ${state.hint.length}-letter target starts with “${state.hint.firstLetter}”.`;
    hb.classList.add('show');
  } else {
    hb.textContent = '';
    hb.classList.remove('show');
  }
}

function updateTimer(state) {
  const r = ROUNDS[state.roundIndex];
  const secs = Math.max(0, Math.ceil(state.timeLeft));
  $('hud-timer-text').textContent =
    `${Math.floor(secs / 60)}:${String(secs % 60).padStart(2, '0')}`;
  const fill = $('hud-timer-fill');
  const frac = Math.max(0, state.timeLeft / r.seconds);
  fill.style.width = `${(frac * 100).toFixed(1)}%`;
  fill.classList.toggle('low', state.timeLeft <= 10);
}

function showOnly(id) {
  for (const s of ['screen-menu', 'screen-game', 'screen-results']) {
    $(s).classList.toggle('hidden', s !== id);
  }
}

export function render(state, actions) {
  if (state.phase === 'menu') {
    showOnly('screen-menu');
    $('menu-best').textContent =
      loadBest() > 0 ? `Best score: ${loadBest()}` : 'No games yet — forge your first words!';
    $('overlay-round').classList.add('hidden');
    $('overlay-pause').classList.add('hidden');
    return;
  }
  if (state.phase === 'results') {
    showOnly('screen-results');
    const res = state.results;
    $('res-score').textContent = String(res.score);
    $('res-words').textContent = `${res.wordsFound} / ${res.wordsTotal}`;
    $('res-accuracy').textContent = `${res.accuracy}%`;
    $('res-best').textContent = res.bestWord;
    $('res-rank').textContent = res.rank;
    const best = Math.max(loadBest(), res.score);
    $('res-best-score').textContent = `Best: ${best}`;
    $('overlay-round').classList.add('hidden');
    $('overlay-pause').classList.add('hidden');
    return;
  }
  showOnly('screen-game');
  renderHud(state);
  renderTargets(state);
  renderRack(state, actions);
  renderFound(state);
  updateTimer(state);
  const roundOverlay = $('overlay-round');
  if (state.phase === 'roundEnd') {
    $('round-title').textContent = state.roundCleared
      ? `Round ${state.roundIndex + 1} cleared!`
      : `Time up — round ${state.roundIndex + 1} over`;
    $('round-lines').innerHTML = '';
    const lines = [
      ['Words this round', `${state.roundScore - state.roundClearBonus - state.roundTimeBonus} pts`],
    ];
    if (state.roundCleared) {
      lines.push(['Clear bonus', `+${state.roundClearBonus} pts`]);
      lines.push([
        `Time bonus (${Math.floor(state.timeLeft)}s left)`,
        `+${state.roundTimeBonus} pts`,
      ]);
    }
    lines.push(['Round total', `${state.roundScore} pts`]);
    lines.push(['Score so far', `${state.score} pts`]);
    for (const [k, v] of lines) {
      const div = document.createElement('div');
      div.className = 'break-row';
      const a = document.createElement('span');
      a.textContent = k;
      const b = document.createElement('span');
      b.textContent = v;
      div.append(a, b);
      $('round-lines').appendChild(div);
    }
    roundOverlay.classList.remove('hidden');
  } else {
    roundOverlay.classList.add('hidden');
  }
  $('overlay-pause').classList.toggle('hidden', state.phase !== 'paused');
}

export function updateTimerOnly(state) {
  if (state.phase === 'playing') updateTimer(state);
}

export function bindActions(actions) {
  $('btn-play').addEventListener('click', () => {
    sfx.click();
    actions.start();
  });
  $('btn-submit').addEventListener('click', () => actions.submit());
  $('btn-clear').addEventListener('click', () => {
    sfx.click();
    actions.clear();
  });
  $('btn-back').addEventListener('click', () => actions.backspace());
  $('btn-shuffle').addEventListener('click', () => {
    sfx.click();
    actions.shuffle();
  });
  $('btn-hint').addEventListener('click', () => actions.hint());
  $('btn-pause').addEventListener('click', () => actions.pause());
  $('btn-resume').addEventListener('click', () => {
    sfx.click();
    actions.resume();
  });
  $('btn-restart').addEventListener('click', () => {
    sfx.click();
    actions.restart();
  });
  $('btn-quit').addEventListener('click', () => {
    sfx.click();
    actions.quit();
  });
  $('btn-next').addEventListener('click', () => {
    sfx.click();
    actions.nextRound();
  });
  $('btn-again').addEventListener('click', () => {
    sfx.click();
    actions.start();
  });
  $('btn-menu').addEventListener('click', () => {
    sfx.click();
    actions.quit();
  });
  const mute = $('btn-mute');
  const paintMute = () => {
    mute.textContent = isMuted() ? '🔇 Muted' : '🔊 Sound';
  };
  mute.addEventListener('click', () => {
    setMuted(!isMuted());
    paintMute();
    if (!isMuted()) sfx.click();
  });
  paintMute();
  document.addEventListener('keydown', (e) => {
    if (e.metaKey || e.ctrlKey || e.altKey) return;
    actions.key(e.key);
  });
}

export function flashTarget(word) {
  const rows = document.querySelectorAll('.target-row');
  rows.forEach((row) => {
    if (row.textContent.includes(word)) row.classList.add('pop');
  });
}
