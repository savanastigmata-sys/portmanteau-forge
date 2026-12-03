// shots.js — the three staged scenes the screenshots are taken from.
// Every scene is scripted, never random: the same ?shot= query paints the
// same picture every time, so the cover, the round and the ending are
// reproducible captures of the game running.

import { BLEND_DEALS } from './blend-deals.js';
import { createRound, forgeDeal, nextDeal } from './round-state.js';
import { validateBlend } from './blend-validator.js';

function dealByBlend(blend) {
  return BLEND_DEALS.find((deal) => deal.blend === blend);
}

/**
 * The pair of cuts that forges this deal's blend. Several pairs can spell
 * the same blend (M + OTEL and MO + TEL both make MOTEL); the staged shot
 * shows the most natural one — the cuts closest to the middle of each word.
 */
function findCuts(deal) {
  let best = null;
  let bestScore = Infinity;
  for (let cutLeft = 1; cutLeft < deal.left.length; cutLeft += 1) {
    for (let cutRight = 1; cutRight < deal.right.length; cutRight += 1) {
      if (!validateBlend(deal, cutLeft, cutRight)) continue;
      const score = Math.abs(cutLeft - deal.left.length / 2) + Math.abs(cutRight - deal.right.length / 2);
      if (score < bestScore) {
        bestScore = score;
        best = { cutLeft, cutRight };
      }
    }
  }
  return best ?? { cutLeft: 1, cutRight: 1 };
}

/** Forge the current deal correctly, whatever its cuts are now. */
function forgeCurrentCorrectly(round) {
  const deal = round.deals[round.index];
  const cuts = findCuts(deal);
  return { cuts, result: forgeDeal(round, cuts.cutLeft, cuts.cutRight) };
}

/**
 * Stage one scene into `state` and return it. `state` keeps its round
 * factory (newRound) for live play; the staged scenes replace the round
 * with a fixed deal order instead.
 */
export function stageShot(name, state) {
  if (name === 'start') {
    state.screen = 'title';
    return state;
  }
  if (name === 'play') {
    const order = ['BRUNCH', 'SMOG', 'MOTEL', 'SPORK', 'GLAMPING', 'INFOTAINMENT'].map(dealByBlend);
    state.round = createRound(null, order);
    state.screen = 'play';
    for (let i = 0; i < 3; i += 1) {
      const { cuts } = forgeCurrentCorrectly(state.round);
      if (i === 2) {
        state.cutLeft = cuts.cutLeft;
        state.cutRight = cuts.cutRight;
        const deal = state.round.deals[state.round.index];
        state.feedback = {
          kind: 'valid',
          text: `VALID BLEND — ${deal.definition} Floor added · Streak ${state.round.streak}.`,
        };
        state.awaitingNext = true;
      } else {
        nextDeal(state.round);
      }
    }
    return state;
  }
  if (name === 'end') {
    const order = ['BRUNCH', 'SMOG', 'MOTEL', 'SPORK', 'INFOTAINMENT', 'GLAMPING'].map(dealByBlend);
    state.round = createRound(null, order);
    state.screen = 'play';
    for (let i = 0; i < 6; i += 1) {
      const deal = state.round.deals[state.round.index];
      if (deal.blend === 'INFOTAINMENT') {
        forgeDeal(state.round, 1, 1);
        forgeDeal(state.round, 1, 1);
      } else {
        forgeCurrentCorrectly(state.round);
      }
      nextDeal(state.round);
    }
    state.screen = 'end';
    state.feedback = null;
    state.awaitingNext = false;
    return state;
  }
  return state;
}
