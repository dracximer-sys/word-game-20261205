// WORDSMITH — boot + input + timer loop + demo modes.
//
// The engine (game.js) owns the rules; this file wires it to the
// renderer (ui.js) and the clock. Demo modes (?shot=menu|play|found
// |results) build fixed, seeded states for screenshots; ?selftest=1
// plays a scripted full game in-page and reports PASS/FAIL in the
// document title so headless Chrome can verify it with --dump-dom.

import {
  createGame, startGame, submit, typeLetter, backspace, clearCurrent,
  shuffleRack, hint, pauseGame, resumeGame, toMenu, nextRound, useTile,
  tick, currentWord,
} from './game.js';
import { render, bindActions, showMessage, updateTimerOnly, saveBest, flashTarget } from './ui.js';
import { sfx, isMuted, setMuted } from './audio.js';
import { ROUNDS, totalWords } from './config.js';

const params = new URLSearchParams(location.search);
const seed = params.has('shot') || params.has('selftest') ? 7 : Date.now() % 100000;
const state = createGame(seed);

function handleEvent(ev) {
  if (!ev) return;
  switch (ev.type) {
    case 'target':
      sfx.target();
      if (ev.combo) sfx.combo();
      showMessage(
        `+${ev.points} ${ev.word}!${ev.combo ? ' COMBO ×2' : ''}`,
        'good',
      );
      flashTarget(ev.word);
      if (ev.roundEnd) {
        sfx.roundClear();
        if (ev.roundEnd.type === 'results') saveBest(state.score);
      }
      break;
    case 'bonus':
      sfx.bonus();
      if (ev.combo) sfx.combo();
      showMessage(
        `+${ev.points} ${ev.word}${ev.combo ? ' COMBO ×2' : ''}`,
        'good',
      );
      break;
    case 'miss':
      sfx.miss();
      showMessage(`“${ev.word}” is not in this round’s word list`, 'bad');
      break;
    case 'already':
      showMessage(`You already found ${ev.word}`, 'info');
      break;
    case 'tooShort':
      showMessage('Words need at least 3 letters', 'info');
      break;
    case 'invalid':
      sfx.miss();
      showMessage(`“${ev.word}” cannot be built from this rack`, 'bad');
      break;
    case 'hint':
      sfx.click();
      showMessage(`Hint −${ev.cost} pts`, 'info');
      break;
    case 'timeout':
      sfx.timeout();
      showMessage('Time’s up!', 'bad');
      if (ev.end && ev.end.type === 'results') saveBest(state.score);
      break;
    case 'results':
      sfx.roundClear();
      saveBest(state.score);
      break;
    default:
      break;
  }
}

const actions = {
  start() {
    startGame(state);
    render(state, actions);
  },
  submit() {
    handleEvent(submit(state));
    render(state, actions);
  },
  clear() {
    clearCurrent(state);
    render(state, actions);
  },
  backspace() {
    backspace(state);
    render(state, actions);
  },
  shuffle() {
    shuffleRack(state);
    render(state, actions);
  },
  hint() {
    const ev = hint(state);
    handleEvent(ev);
    render(state, actions);
  },
  pause() {
    pauseGame(state);
    render(state, actions);
  },
  resume() {
    resumeGame(state);
    render(state, actions);
  },
  restart() {
    startGame(state);
    render(state, actions);
  },
  quit() {
    toMenu(state);
    render(state, actions);
  },
  nextRound() {
    nextRound(state);
    render(state, actions);
  },
  useTile(index) {
    const ev = useTile(state, index);
    if (ev.type === 'typed') sfx.type();
    render(state, actions);
  },
  key(k) {
    if (k === 'm' || k === 'M') {
      setMuted(!isMuted());
      const btn = document.getElementById('btn-mute');
      if (btn) btn.textContent = isMuted() ? '🔇 Muted' : '🔊 Sound';
      if (!isMuted()) sfx.click();
      return;
    }
    if (state.phase === 'menu') {
      if (k === 'Enter' || k === ' ') actions.start();
      return;
    }
    if (state.phase === 'results') {
      if (k === 'Enter') actions.start();
      return;
    }
    if (state.phase === 'roundEnd') {
      if (k === 'Enter') actions.nextRound();
      return;
    }
    if (state.phase === 'paused') {
      if (k === 'p' || k === 'P' || k === 'Escape' || k === 'Enter') {
        actions.resume();
      }
      return;
    }
    // playing — every letter key types (P and R are rack letters,
    // so pause/restart are button-only while playing). M is safe:
    // no rack contains M.
    if (k === 'Enter') actions.submit();
    else if (k === 'Backspace') actions.backspace();
    else if (k === 'Escape') actions.clear();
    else if (/^[a-zA-Z]$/.test(k)) {
      const ev = typeLetter(state, k);
      if (ev.type === 'typed') sfx.type();
      render(state, actions);
    }
  },
};

function typeWord(word) {
  for (const ch of word) typeLetter(state, ch);
}

function submitWord(word) {
  typeWord(word);
  return submit(state);
}

// Deterministic demo states for screenshots. All drive the real
// engine, so what you see is what a player would see.
function buildShot(kind) {
  if (kind === 'menu') {
    toMenu(state);
    return;
  }
  if (kind === 'results') {
    startGame(state);
    state.results = {
      score: 2840,
      wordsFound: 38,
      wordsTotal: totalWords(),
      correct: 41,
      misses: 7,
      accuracy: 85,
      bestWord: 'ENTRAILS',
      rank: 'Anagram Ace',
    };
    state.score = 2840;
    state.phase = 'results';
    return;
  }
  if (kind === 'play') {
    startGame(state);
    nextRoundlessPlay();
    return;
  }
  if (kind === 'found') {
    startGame(state);
    submitWord('PLATE');
    submitWord('SALE');
    handleEvent(submitWord('PASTEL')); // streak 3 → combo ×2, +240
    state.timeLeft = 52;
    return;
  }
  toMenu(state);
}

function nextRoundlessPlay() {
  // Round 1: clear it, then set up a lively mid-round-2 state.
  submitWord('PASTEL');
  submitWord('PLATES');
  submitWord('STAPLE');
  nextRound(state);
  submitWord('LISTEN');
  submitWord('TILES');
  submitWord('LINE');
  submitWord('SITE');
  submitWord('STEIN');
  submitWord('TINSEL');
  typeWord('SIL'); // half-typed SILENT, not submitted
  state.timeLeft = 47;
}

// In-page self test: plays the whole game with the engine and
// reports in the title (readable via headless --dump-dom).
function selfTest() {
  const notes = [];
  const fail = (msg) => {
    notes.push(`FAIL: ${msg}`);
    document.title = `SELFTEST FAIL — ${notes.join('; ')}`;
    const el = document.getElementById('selftest');
    if (el) el.textContent = document.title;
    return false;
  };
  try {
    startGame(state);
    if (state.phase !== 'playing') return fail('did not start');
    for (let r = 0; r < ROUNDS.length; r++) {
      if (state.roundIndex !== r) return fail(`round index ${state.roundIndex} != ${r}`);
      for (const w of ROUNDS[r].targets) {
        const ev = submitWord(w);
        if (ev.type !== 'target') return fail(`submit ${w} gave ${ev.type}`);
      }
      if (r < ROUNDS.length - 1) {
        if (state.phase !== 'roundEnd') return fail(`round ${r + 1} did not end`);
        nextRound(state);
      }
    }
    if (state.phase !== 'results') return fail('no results after round 6');
    if (!state.results || state.results.score <= 0) return fail('bad results');
    const finalScore = state.results.score;
    const finalResults = state.results;
    // Mechanics spot-checks on a fresh game.
    startGame(state);
    const miss = submitWord('TAPE'); // formable from the rack, not in the list
    if (miss.type !== 'miss') return fail('TAPE was not a miss');
    const short = submitWord('AT');
    if (short.type !== 'tooShort') return fail('AT was not tooShort');
    const h = hint(state);
    if (h.type !== 'hint') return fail('hint failed');
    const before = state.rack.join('');
    shuffleRack(state);
    const after = state.rack.join('');
    if (before.split('').sort().join('') !== after.split('').sort().join('')) {
      return fail('shuffle changed the letter multiset');
    }
    pauseGame(state);
    if (state.phase !== 'paused') return fail('pause failed');
    resumeGame(state);
    if (state.phase !== 'playing') return fail('resume failed');
    tick(state, 9999);
    if (state.phase !== 'roundEnd') return fail('timeout did not end round');
    document.title =
      `SELFTEST PASS — score=${finalScore} results=${JSON.stringify(finalResults)}`;
    const el = document.getElementById('selftest');
    if (el) el.textContent = document.title;
    return true;
  } catch (err) {
    return fail(`exception ${err.message}`);
  }
}

function keyTest() {
  // Drives the game through real KeyboardEvents on the document, so
  // the keydown mapping itself is tested — not just the engine.
  const press = (key) =>
    document.dispatchEvent(new KeyboardEvent('keydown', { key }));
  const fail = (msg) => {
    document.title = `KEYTEST FAIL — ${msg}`;
    const el = document.getElementById('selftest');
    if (el) el.textContent = document.title;
    return false;
  };
  try {
    if (state.phase !== 'menu') return fail('not on menu at boot');
    press('Enter');
    if (state.phase !== 'playing') return fail('Enter did not start');
    for (const ch of 'PASTEL') press(ch);
    if (currentWord(state) !== 'PASTEL') {
      return fail(`typed word is ${currentWord(state)}`);
    }
    press('Enter');
    if (!state.foundTargets.includes('PASTEL')) {
      return fail('keyboard PASTEL was not accepted');
    }
    // 'p' is a rack letter: it must TYPE, never pause.
    press('p');
    if (currentWord(state) !== 'P') return fail('p did not type a tile');
    press('Backspace');
    if (currentWord(state) !== '') return fail('Backspace did not delete');
    press('Escape');
    press('m'); // mute toggle must not throw
    press('Enter'); // empty submit -> tooShort, stays playing
    if (state.phase !== 'playing') return fail('empty submit left playing');
    document.title =
      `KEYTEST PASS — score=${state.score} found=${state.foundTargets.join(',')}`;
    const el = document.getElementById('selftest');
    if (el) el.textContent = document.title;
    return true;
  } catch (err) {
    return fail(`exception ${err.message}`);
  }
}

window.addEventListener('error', (e) => {
  document.title = `SELFTEST FAIL — window error: ${e.message}`;
});

bindActions(actions);
render(state, actions);

if (params.has('shot')) {
  buildShot(params.get('shot'));
  render(state, actions);
} else if (params.has('selftest')) {
  selfTest();
  render(state, actions);
} else if (params.has('keytest')) {
  keyTest();
  render(state, actions);
} else {
  // Live play: 10 Hz timer.
  let lastWhole = -1;
  setInterval(() => {
    if (state.phase !== 'playing') return;
    const ev = tick(state, 0.1);
    if (ev) handleEvent(ev);
    const whole = Math.ceil(state.timeLeft);
    if (state.timeLeft <= 5 && whole !== lastWhole) {
      lastWhole = whole;
      sfx.tick();
    }
    updateTimerOnly(state);
    if (ev) render(state, actions);
  }, 100);
}
