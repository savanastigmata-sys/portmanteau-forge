// main.js — boot: ?shot=start|play|end stages one scene for a screenshot
// and sets window.__shotReady; anything else runs the live game.
// The round draws its six deals from a seeded random, so ?seed=N replays
// the same round every time.

import { createRandom, seedFromQuery } from './random.js';
import { createRound } from './round-state.js';
import { renderGame } from './game-view.js';
import { bindControls } from './game-controls.js';
import { stageShot } from './shots.js';

const params = new URLSearchParams(window.location.search);
const shot = params.get('shot');
const seed = seedFromQuery(params);
const random = createRandom(seed);

const app = document.getElementById('app');
const status = document.getElementById('status');

const BEST_FLOORS_KEY = 'portmanteau-forge.best-floors';
const BEST_STREAK_KEY = 'portmanteau-forge.best-streak';

function readBest(key) {
  try {
    return Number.parseInt(window.localStorage.getItem(key) ?? '0', 10) || 0;
  } catch {
    return 0;
  }
}

function saveBest(key, value) {
  try {
    window.localStorage.setItem(key, String(value));
  } catch {
    // Storage can be off (private windows): the best then lasts one visit.
  }
}

const state = {
  screen: 'title',
  round: createRound(random),
  cutLeft: 2,
  cutRight: 2,
  feedback: null,
  awaitingNext: false,
  returnTo: 'title',
  bestFloors: readBest(BEST_FLOORS_KEY),
  bestStreak: readBest(BEST_STREAK_KEY),
  newRound() {
    state.round = createRound(random);
  },
  saveBest() {
    if (state.round.floors.length > state.bestFloors) {
      state.bestFloors = state.round.floors.length;
      saveBest(BEST_FLOORS_KEY, state.bestFloors);
    }
    if (state.round.bestStreak > state.bestStreak) {
      state.bestStreak = state.round.bestStreak;
      saveBest(BEST_STREAK_KEY, state.bestStreak);
    }
  },
};

function runShot(name) {
  stageShot(name, state);
  renderGame(app, state);
  requestAnimationFrame(() => {
    renderGame(app, state);
    window.__shotReady = true;
  });
}

function runGame() {
  const redraw = () => renderGame(app, state);
  const announce = (message) => {
    status.textContent = message;
  };
  bindControls(app, state, redraw, announce);
  renderGame(app, state);
  announce('Portmanteau Forge. Press Enter or click Start Forging.');
}

if (shot) runShot(shot);
else runGame();
