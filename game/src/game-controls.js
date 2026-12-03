// game-controls.js — every move the player makes: clicks on cut marks,
// the FORGE button, the keyboard. Controls never render; they change the
// state and ask the view to paint again.

import { forgeDeal, nextDeal, roundOver } from './round-state.js';

/** The cut a fresh deal opens with: two letters, or the last split. */
export function defaultCut(word) {
  return Math.min(2, word.length - 1);
}

function clampCut(cut, word) {
  if (cut < 1) return 1;
  if (cut > word.length - 1) return word.length - 1;
  return cut;
}

/** Wire clicks (delegated) and keys for one game. `redraw` repaints. */
export function bindControls(root, state, redraw, announce) {
  function resetDealCuts() {
    const deal = state.round.deals[state.round.index];
    state.cutLeft = defaultCut(deal.left);
    state.cutRight = defaultCut(deal.right);
    state.feedback = null;
    state.awaitingNext = false;
  }

  function startRound() {
    if (typeof state.newRound === 'function') state.newRound();
    state.screen = 'play';
    resetDealCuts();
    announce('Playing. Pick two cuts, then forge.');
    redraw();
  }

  function doForge() {
    if (state.screen !== 'play' || state.awaitingNext) return;
    const round = state.round;
    const deal = round.deals[round.index];
    const result = forgeDeal(round, state.cutLeft, state.cutRight);
    if (result.valid) {
      state.feedback = {
        kind: 'valid',
        text: `VALID BLEND — ${deal.definition} Floor added · Streak ${round.streak}.`,
      };
      state.awaitingNext = true;
      announce(`Valid blend, ${deal.blend}. Floor added. Streak ${round.streak}.`);
    } else if (result.lost) {
      state.feedback = {
        kind: 'lost',
        text: `Deal lost — the blend was ${deal.blend}.`,
      };
      state.awaitingNext = true;
      announce(`Deal lost. The blend was ${deal.blend}.`);
    } else {
      state.feedback = {
        kind: 'invalid',
        text: `Not a recognized blend. Change a cut — ${result.triesLeft} ${result.triesLeft === 1 ? 'try' : 'tries'} left.`,
      };
      announce('Not a recognized blend. Change a cut.');
    }
    redraw();
  }

  function doNext() {
    if (!state.awaitingNext) return;
    nextDeal(state.round);
    if (roundOver(state.round)) {
      state.screen = 'end';
      if (typeof state.saveBest === 'function') state.saveBest();
      announce(`Round complete. ${state.round.floors.length} of 6 floors built.`);
    } else {
      resetDealCuts();
      announce(`Deal ${state.round.index + 1} of 6.`);
    }
    redraw();
  }

  root.addEventListener('click', (event) => {
    const target = event.target.closest('[data-action]');
    if (!target) return;
    const action = target.dataset.action;
    if (action === 'start' || action === 'again') startRound();
    else if (action === 'forge') doForge();
    else if (action === 'next') doNext();
    else if (action === 'review') {
      state.returnTo = state.screen;
      state.screen = 'review';
      redraw();
    } else if (action === 'back') {
      state.screen = state.returnTo || 'title';
      redraw();
    } else if (action === 'cut-left' && !state.awaitingNext) {
      state.cutLeft = clampCut(Number.parseInt(target.dataset.cut, 10), state.round.deals[state.round.index].left);
      state.feedback = null;
      redraw();
    } else if (action === 'cut-right' && !state.awaitingNext) {
      state.cutRight = clampCut(Number.parseInt(target.dataset.cut, 10), state.round.deals[state.round.index].right);
      state.feedback = null;
      redraw();
    }
  });

  document.addEventListener('keydown', (event) => {
    if (state.screen === 'title' && (event.key === 'Enter' || event.key === ' ')) {
      event.preventDefault();
      startRound();
      return;
    }
    if (state.screen !== 'play') return;
    const deal = state.round.deals[state.round.index];
    if (state.awaitingNext) {
      if (event.key === 'Enter' || event.key === ' ' || event.key === 'n' || event.key === 'N') {
        event.preventDefault();
        doNext();
      }
      return;
    }
    if (event.key === 'ArrowLeft') {
      state.cutLeft = clampCut(state.cutLeft - 1, deal.left);
      state.feedback = null;
      redraw();
    } else if (event.key === 'ArrowRight') {
      state.cutLeft = clampCut(state.cutLeft + 1, deal.left);
      state.feedback = null;
      redraw();
    } else if (event.key === 'ArrowUp') {
      event.preventDefault();
      state.cutRight = clampCut(state.cutRight - 1, deal.right);
      state.feedback = null;
      redraw();
    } else if (event.key === 'ArrowDown') {
      event.preventDefault();
      state.cutRight = clampCut(state.cutRight + 1, deal.right);
      state.feedback = null;
      redraw();
    } else if (event.key === 'Enter' || event.key === ' ') {
      event.preventDefault();
      doForge();
    } else if (event.key === 'r' || event.key === 'R') {
      startRound();
    }
  });
}
