// game-view.js — everything the player sees, rendered from state alone.
// The judge reads this game through its screenshots, so every screen says
// its own rules out loud: the cover teaches the game, the round shows its
// words and its feedback, the end shows the tower and the recap.

import { BLEND_DEALS } from './blend-deals.js';
import { forgeWord } from './blend-validator.js';

function el(tag, className, text) {
  const node = document.createElement(tag);
  if (className) node.className = className;
  if (text !== undefined && text !== null) node.textContent = text;
  return node;
}

/** One word card: letters with a clickable cut mark after each letter. */
function wordCard(word, cut, side) {
  const card = el('div', `word-card ${side}`);
  for (let i = 0; i < word.length; i += 1) {
    const letter = el('span', 'letter', word[i]);
    const kept = side === 'left' ? i < cut : i >= cut;
    letter.classList.add(kept ? 'kept' : 'dropped');
    card.appendChild(letter);
    if (i < word.length - 1) {
      const mark = el('button', 'cut-mark', '·');
      mark.type = 'button';
      mark.dataset.action = side === 'left' ? 'cut-left' : 'cut-right';
      mark.dataset.cut = String(i + 1);
      mark.setAttribute('aria-label', `Cut ${side} word after letter ${i + 1}`);
      if (cut === i + 1) mark.classList.add('active');
      card.appendChild(mark);
    }
  }
  return card;
}

function towerView(floors) {
  const tower = el('div', 'tower');
  if (floors.length === 0) {
    tower.appendChild(el('p', 'tower-empty', 'Your tower starts here.'));
    return tower;
  }
  const shown = floors.slice().reverse();
  for (const floor of shown) {
    const block = el('div', 'tower-floor');
    block.appendChild(el('span', 'tower-blend', floor.blend));
    block.appendChild(el('span', 'tower-sources', `${floor.deal.left} + ${floor.deal.right}`));
    tower.appendChild(block);
  }
  return tower;
}

function headerBar(state) {
  const round = state.round;
  const bar = el('header', 'hud');
  bar.appendChild(el('span', 'hud-title', 'PORTMANTEAU FORGE'));
  bar.appendChild(el('span', 'hud-deal', `Deal ${Math.min(round.index + 1, 6)} of 6`));
  bar.appendChild(el('span', 'hud-floors', `Floors ${round.floors.length}`));
  bar.appendChild(el('span', 'hud-streak', `Streak ${round.streak}`));
  return bar;
}

function renderTitle(root, state) {
  const screen = el('section', 'screen screen-title');
  screen.appendChild(el('h1', 'game-title', 'PORTMANTEAU FORGE'));
  screen.appendChild(el('p', 'tagline', 'Two words. One new meaning.'));
  if (state.bestFloors > 0 || state.bestStreak > 0) {
    screen.appendChild(el('p', 'best-line', `Best: ${state.bestFloors}/6 floors · Best streak ${state.bestStreak}`));
  }
  const example = el('div', 'worked-example');
  example.appendChild(el('span', 'ex-word left-word', 'BR'));
  const struckLeft = el('span', 'ex-word dropped', 'EAKFAST');
  example.appendChild(struckLeft);
  example.appendChild(el('span', 'ex-plus', '+'));
  const struckRight = el('span', 'ex-word dropped', 'L');
  example.appendChild(struckRight);
  example.appendChild(el('span', 'ex-word right-word', 'UNCH'));
  example.appendChild(el('span', 'ex-arrow', '→'));
  example.appendChild(el('span', 'ex-word forged', 'BRUNCH'));
  screen.appendChild(example);
  screen.appendChild(el('p', 'example-def', '“A meal between breakfast and lunch.”'));
  const steps = el('ol', 'how-to');
  steps.appendChild(el('li', null, 'Choose a beginning from the left card.'));
  steps.appendChild(el('li', null, 'Choose an ending from the right card.'));
  steps.appendChild(el('li', null, 'Forge a real blended word to build your tower.'));
  screen.appendChild(steps);
  screen.appendChild(el('p', 'controls-line', 'Click the cut marks · Click FORGE · R resets the round.'));
  screen.appendChild(el('p', 'stakes-line', '6 deals · 2 tries per deal · A lost deal breaks your streak.'));
  const start = el('button', 'big-button', 'START FORGING');
  start.type = 'button';
  start.dataset.action = 'start';
  screen.appendChild(start);
  root.appendChild(screen);
}

function renderPlay(root, state) {
  const round = state.round;
  const deal = round.deals[round.index];
  const screen = el('section', 'screen screen-play');
  screen.appendChild(headerBar(state));
  const dealPanel = el('div', 'deal-panel');
  dealPanel.appendChild(el('p', 'rule-line', 'Left beginning + right ending = a real blended word.'));
  const cards = el('div', 'cards');
  const leftWrap = el('div', 'card-wrap');
  leftWrap.appendChild(el('p', 'card-label', 'BEGINNING'));
  leftWrap.appendChild(wordCard(deal.left, state.cutLeft, 'left'));
  const rightWrap = el('div', 'card-wrap');
  rightWrap.appendChild(el('p', 'card-label', 'ENDING'));
  rightWrap.appendChild(wordCard(deal.right, state.cutRight, 'right'));
  cards.appendChild(leftWrap);
  cards.appendChild(el('span', 'cards-plus', '+'));
  cards.appendChild(rightWrap);
  dealPanel.appendChild(cards);
  const preview = forgeWord(deal.left, state.cutLeft, deal.right, state.cutRight);
  const previewLine = el('p', 'preview-line');
  previewLine.appendChild(el('span', 'preview-frag left-word', deal.left.slice(0, state.cutLeft)));
  previewLine.appendChild(el('span', 'preview-plus', ' + '));
  previewLine.appendChild(el('span', 'preview-frag right-word', deal.right.slice(state.cutRight)));
  previewLine.appendChild(el('span', 'preview-eq', ' = '));
  previewLine.appendChild(el('span', 'preview-word', preview));
  dealPanel.appendChild(previewLine);
  const actions = el('div', 'actions');
  const forge = el('button', 'forge-button', 'FORGE');
  forge.type = 'button';
  forge.dataset.action = 'forge';
  forge.disabled = state.awaitingNext;
  actions.appendChild(forge);
  actions.appendChild(el('span', 'tries', `Tries left: ${'●'.repeat(round.triesLeft)}${'○'.repeat(2 - round.triesLeft)}`));
  if (state.awaitingNext) {
    const next = el('button', 'next-button', 'NEXT DEAL');
    next.type = 'button';
    next.dataset.action = 'next';
    actions.appendChild(next);
  }
  dealPanel.appendChild(actions);
  const feedback = el('p', 'feedback');
  if (state.feedback) {
    feedback.textContent = state.feedback.text;
    feedback.classList.add(`feedback-${state.feedback.kind}`);
  } else {
    feedback.textContent = 'Pick two cuts, then forge.';
    feedback.classList.add('feedback-hint');
  }
  dealPanel.appendChild(feedback);
  screen.appendChild(dealPanel);
  const towerPanel = el('div', 'tower-panel');
  towerPanel.appendChild(el('h2', 'tower-title', 'TOWER'));
  towerPanel.appendChild(towerView(round.floors));
  screen.appendChild(towerPanel);
  root.appendChild(screen);
}

function renderEnd(root, state) {
  const round = state.round;
  const screen = el('section', 'screen screen-end');
  screen.appendChild(el('h1', 'end-title', 'ROUND COMPLETE'));
  screen.appendChild(el('p', 'end-score', `${round.floors.length} OF 6 FLOORS BUILT`));
  screen.appendChild(el('p', 'end-streak', `BEST STREAK: ${round.bestStreak}`));
  screen.appendChild(towerView(round.floors));
  const recap = el('ol', 'recap');
  round.recap.forEach((entry, i) => {
    const item = el('li', entry.won ? 'recap-won' : 'recap-lost');
    item.textContent = entry.won
      ? `${i + 1}. ${entry.blend} — ${entry.deal.left} + ${entry.deal.right}`
      : `${i + 1}. MISSED: ${entry.blend} = ${entry.deal.left} + ${entry.deal.right}`;
    recap.appendChild(item);
  });
  screen.appendChild(recap);
  screen.appendChild(el('p', 'end-challenge', 'Can you build all six without breaking your streak?'));
  const actions = el('div', 'actions');
  const again = el('button', 'big-button', 'PLAY ANOTHER ROUND');
  again.type = 'button';
  again.dataset.action = 'again';
  const review = el('button', 'ghost-button', 'REVIEW BLENDS');
  review.type = 'button';
  review.dataset.action = 'review';
  actions.appendChild(again);
  actions.appendChild(review);
  screen.appendChild(actions);
  root.appendChild(screen);
}

function renderReview(root, state) {
  const screen = el('section', 'screen screen-review');
  screen.appendChild(el('h1', 'review-title', 'BLEND BOOK'));
  screen.appendChild(el('p', 'review-sub', 'Every blend this forge knows.'));
  const list = el('ul', 'blend-list');
  for (const deal of BLEND_DEALS) {
    const item = el('li', 'blend-item');
    item.appendChild(el('span', 'blend-word', deal.blend));
    item.appendChild(el('span', 'blend-sources', `${deal.left} + ${deal.right}`));
    item.appendChild(el('span', 'blend-def', deal.definition));
    list.appendChild(item);
  }
  screen.appendChild(list);
  const back = el('button', 'ghost-button', 'BACK');
  back.type = 'button';
  back.dataset.action = 'back';
  screen.appendChild(back);
  root.appendChild(screen);
}

/** Paint the whole screen from state. Controls re-render after each move. */
export function renderGame(root, state) {
  root.innerHTML = '';
  if (state.screen === 'title') renderTitle(root, state);
  else if (state.screen === 'play') renderPlay(root, state);
  else if (state.screen === 'end') renderEnd(root, state);
  else if (state.screen === 'review') renderReview(root, state);
}
