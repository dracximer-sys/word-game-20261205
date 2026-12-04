// WORDSMITH — pure game logic. No DOM, no clock, no Math.random:
// every decision is a function of the state, so the Node test suite
// can drive a full six-round playthrough and the browser UI is a
// thin renderer over the same functions.
//
// Rules (see README.md for the player-facing version):
// - 6 rounds. Each round shows a rack of letters and hides 3 target
//   words; a bonus-word list hides extra points.
// - Type or click rack tiles to build a word (each tile once per
//   word), Enter submits. Words must be at least 3 letters.
// - Target word: 20 points per letter. Bonus word: 5 per letter.
//   Every 3rd correct word in a row scores double (combo).
// - Round ends when all 3 targets are found (clear bonus 100 +
//   5 per second left) or the timer hits zero.
// - Hint (-25 points, score never below 0) reveals the first letter
//   and length of an unfound target.
// - After round 6: results with total score, words found, accuracy,
//   best word and a rank title.

import { ROUNDS, SCORING, rankFor, totalWords } from './config.js';
import { rackOrder } from './rng.js';

export function createGame(seed = 7) {
  return {
    seed,
    phase: 'menu', // menu | playing | roundEnd | results | paused
    roundIndex: 0,
    rack: [],
    current: [], // rack indices, in typed order
    foundTargets: [],
    foundBonus: [],
    score: 0,
    roundScore: 0,
    roundClearBonus: 0,
    roundTimeBonus: 0,
    roundCleared: false,
    streak: 0,
    correct: 0,
    misses: 0,
    totalTargetsFound: 0,
    totalBonusFound: 0,
    bestWord: '',
    timeLeft: 0,
    hintsUsed: 0,
    hint: null, // { length, firstLetter } | null
    lastEvent: null,
    results: null,
    shuffleCount: 0,
    pausedFrom: null,
  };
}

export function currentWord(state) {
  return state.current.map((i) => state.rack[i]).join('');
}

function setupRound(state, roundIndex) {
  const round = ROUNDS[roundIndex];
  state.roundIndex = roundIndex;
  state.rack = rackOrder(round.rack, state.seed, roundIndex);
  state.current = [];
  state.foundTargets = [];
  state.foundBonus = [];
  state.roundScore = 0;
  state.roundClearBonus = 0;
  state.roundTimeBonus = 0;
  state.roundCleared = false;
  state.timeLeft = round.seconds;
  state.hintsUsed = 0;
  state.hint = null;
  state.lastEvent = null;
}

export function startGame(state) {
  state.score = 0;
  state.streak = 0;
  state.correct = 0;
  state.misses = 0;
  state.totalTargetsFound = 0;
  state.totalBonusFound = 0;
  state.bestWord = '';
  state.results = null;
  state.shuffleCount = 0;
  setupRound(state, 0);
  state.phase = 'playing';
  return { type: 'started', round: ROUNDS[0] };
}

export function round(state) {
  return ROUNDS[state.roundIndex];
}

export function useTile(state, index) {
  if (state.phase !== 'playing') return { type: 'ignored' };
  if (index < 0 || index >= state.rack.length) return { type: 'ignored' };
  if (state.current.includes(index)) return { type: 'ignored' };
  state.current.push(index);
  return { type: 'typed', word: currentWord(state) };
}

export function typeLetter(state, letter) {
  if (state.phase !== 'playing') return { type: 'ignored' };
  const upper = String(letter).toUpperCase();
  for (let i = 0; i < state.rack.length; i++) {
    if (state.rack[i] === upper && !state.current.includes(i)) {
      return useTile(state, i);
    }
  }
  return { type: 'noTile', letter: upper };
}

export function backspace(state) {
  if (state.phase !== 'playing') return { type: 'ignored' };
  state.current.pop();
  return { type: 'typed', word: currentWord(state) };
}

export function clearCurrent(state) {
  if (state.phase !== 'playing') return { type: 'ignored' };
  state.current = [];
  return { type: 'typed', word: '' };
}

function formable(word, rack) {
  const pool = rack.slice();
  for (const ch of word) {
    const i = pool.indexOf(ch);
    if (i === -1) return false;
    pool.splice(i, 1);
  }
  return true;
}

function scoreHit(state, basePoints) {
  state.streak += 1;
  const combo = state.streak % SCORING.comboEvery === 0;
  const points = combo ? basePoints * 2 : basePoints;
  state.score += points;
  state.roundScore += points;
  state.correct += 1;
  return { points, combo };
}

function noteFound(state, word) {
  if (!state.bestWord || word.length > state.bestWord.length) {
    state.bestWord = word;
  }
}

function finishRound(state, cleared) {
  state.roundCleared = cleared;
  if (cleared) {
    state.roundClearBonus = SCORING.roundClearBonus;
    state.roundTimeBonus =
      SCORING.timeBonusPerSecond * Math.floor(state.timeLeft);
    state.score += state.roundClearBonus + state.roundTimeBonus;
    state.roundScore += state.roundClearBonus + state.roundTimeBonus;
  }
  if (state.roundIndex >= ROUNDS.length - 1) {
    state.phase = 'results';
    const total = state.correct + state.misses;
    state.results = {
      score: state.score,
      wordsFound: state.totalTargetsFound + state.totalBonusFound,
      wordsTotal: totalWords(),
      correct: state.correct,
      misses: state.misses,
      accuracy: total === 0 ? 0 : Math.round((state.correct / total) * 100),
      bestWord: state.bestWord || '—',
      rank: rankFor(state.score),
    };
    return { type: 'results', results: state.results };
  }
  state.phase = 'roundEnd';
  return {
    type: 'roundEnd',
    cleared,
    roundScore: state.roundScore,
    clearBonus: state.roundClearBonus,
    timeBonus: state.roundTimeBonus,
    timeLeft: Math.floor(state.timeLeft),
  };
}

export function submit(state) {
  if (state.phase !== 'playing') return { type: 'ignored' };
  const word = currentWord(state);
  state.current = [];
  if (word.length < SCORING.minWordLength) {
    state.lastEvent = { type: 'tooShort', word };
    return state.lastEvent;
  }
  if (!formable(word, state.rack)) {
    // Unreachable through tiles, but the check keeps the engine honest.
    state.misses += 1;
    state.streak = 0;
    state.lastEvent = { type: 'invalid', word };
    return state.lastEvent;
  }
  const r = round(state);
  if (r.targets.includes(word)) {
    if (state.foundTargets.includes(word)) {
      state.lastEvent = { type: 'already', word };
      return state.lastEvent;
    }
    state.foundTargets.push(word);
    state.totalTargetsFound += 1;
    noteFound(state, word);
    const hit = scoreHit(state, SCORING.targetPerLetter * word.length);
    const event = {
      type: 'target',
      word,
      ...hit,
      score: state.score,
      targetsLeft: r.targets.length - state.foundTargets.length,
    };
    state.lastEvent = event;
    if (state.foundTargets.length === r.targets.length) {
      const end = finishRound(state, true);
      event.roundEnd = end;
    }
    return event;
  }
  if (r.bonus.includes(word)) {
    if (state.foundBonus.includes(word)) {
      state.lastEvent = { type: 'already', word };
      return state.lastEvent;
    }
    state.foundBonus.push(word);
    state.totalBonusFound += 1;
    noteFound(state, word);
    const hit = scoreHit(state, SCORING.bonusPerLetter * word.length);
    const event = {
      type: 'bonus',
      word,
      ...hit,
      score: state.score,
    };
    state.lastEvent = event;
    return event;
  }
  state.misses += 1;
  state.streak = 0;
  state.lastEvent = { type: 'miss', word };
  return state.lastEvent;
}

export function tick(state, dtSeconds) {
  if (state.phase !== 'playing') return null;
  state.timeLeft -= dtSeconds;
  if (state.timeLeft <= 0) {
    state.timeLeft = 0;
    const end = finishRound(state, false);
    state.lastEvent = { type: 'timeout', end };
    return state.lastEvent;
  }
  return null;
}

export function nextRound(state) {
  if (state.phase !== 'roundEnd') return { type: 'ignored' };
  setupRound(state, state.roundIndex + 1);
  state.phase = 'playing';
  return { type: 'started', round: round(state) };
}

export function shuffleRack(state) {
  if (state.phase !== 'playing') return { type: 'ignored' };
  state.shuffleCount += 1;
  const letters = state.rack.slice();
  // Re-shuffle from the same seed stream, one step further each time.
  const rng = rackOrderRng(state.seed, state.roundIndex, state.shuffleCount);
  const order = letters.slice();
  for (let i = order.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    const tmp = order[i];
    order[i] = order[j];
    order[j] = tmp;
  }
  state.rack = order;
  state.current = [];
  return { type: 'shuffled' };
}

function rackOrderRng(seed, roundIndex, shuffleCount) {
  // Same family as rng.js's mulberry32, inlined here to keep this
  // module dependency-light; behaviour matches rackOrder's stream.
  let a = ((seed * 2654435761 + roundIndex * 97 + 7 + shuffleCount * 13) >>> 0);
  return function next() {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function hint(state) {
  if (state.phase !== 'playing') return { type: 'ignored' };
  const r = round(state);
  const unfound = r.targets.filter((w) => !state.foundTargets.includes(w));
  if (unfound.length === 0) return { type: 'noHint' };
  const cost = Math.min(SCORING.hintCost, state.score);
  state.score -= cost;
  const word = unfound[state.hintsUsed % unfound.length];
  state.hintsUsed += 1;
  state.hint = { length: word.length, firstLetter: word[0] };
  return { type: 'hint', cost, length: word.length, firstLetter: word[0] };
}

export function pauseGame(state) {
  if (state.phase !== 'playing') return { type: 'ignored' };
  state.pausedFrom = 'playing';
  state.phase = 'paused';
  return { type: 'paused' };
}

export function resumeGame(state) {
  if (state.phase !== 'paused') return { type: 'ignored' };
  state.phase = 'playing';
  state.pausedFrom = null;
  return { type: 'resumed' };
}

export function toMenu(state) {
  state.phase = 'menu';
  state.results = null;
  return { type: 'menu' };
}

export function restartGame(state) {
  return startGame(state);
}
