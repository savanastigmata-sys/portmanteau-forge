// round-state.js — one round of Portmanteau Forge: six deals, two tries
// each, a tower that grows with every forged blend, a streak that breaks
// the moment a deal is lost.

import { BLEND_DEALS, DEALS_PER_ROUND, TRIES_PER_DEAL } from './blend-deals.js';
import { validateBlend } from './blend-validator.js';

/** A shuffled copy of the deals, drawn with the round's own random. */
function drawDeals(random, count) {
  const pool = BLEND_DEALS.slice();
  for (let i = pool.length - 1; i > 0; i -= 1) {
    const j = Math.floor(random() * (i + 1));
    const held = pool[i];
    pool[i] = pool[j];
    pool[j] = held;
  }
  return pool.slice(0, count);
}

/**
 * A fresh round. `deals` may be given (staged screenshots use a fixed
 * order); otherwise the round draws its own six from the deck.
 */
export function createRound(random, deals) {
  const picked = deals ? deals.slice(0, DEALS_PER_ROUND) : drawDeals(random, DEALS_PER_ROUND);
  return {
    deals: picked,
    index: 0,
    triesLeft: TRIES_PER_DEAL,
    floors: [],
    streak: 0,
    bestStreak: 0,
    lost: [],
    recap: [],
  };
}

/** The deal the player is working on now, or null when the round is over. */
export function currentDeal(round) {
  return round.index < round.deals.length ? round.deals[round.index] : null;
}

/** True once all six deals have been played. */
export function roundOver(round) {
  return round.index >= round.deals.length;
}

/**
 * Forge the current deal at the given cuts. Returns what happened:
 * { forged, valid, lost, triesLeft } — `lost` is true when the deal is
 * gone (its two tries spent), and the streak breaks with it.
 */
export function forgeDeal(round, cutLeft, cutRight) {
  const deal = currentDeal(round);
  const forged = deal.left.slice(0, cutLeft) + deal.right.slice(cutRight);
  if (validateBlend(deal, cutLeft, cutRight)) {
    round.floors.push({ deal, blend: deal.blend });
    round.recap.push({ deal, blend: deal.blend, won: true });
    round.streak += 1;
    if (round.streak > round.bestStreak) round.bestStreak = round.streak;
    return { forged, valid: true, lost: false, triesLeft: round.triesLeft };
  }
  round.triesLeft -= 1;
  if (round.triesLeft <= 0) {
    round.lost.push({ deal, blend: deal.blend });
    round.recap.push({ deal, blend: deal.blend, won: false });
    round.streak = 0;
    return { forged, valid: false, lost: true, triesLeft: 0 };
  }
  return { forged, valid: false, lost: false, triesLeft: round.triesLeft };
}

/** Move on to the next deal and restore its two tries. */
export function nextDeal(round) {
  round.index += 1;
  round.triesLeft = TRIES_PER_DEAL;
}
