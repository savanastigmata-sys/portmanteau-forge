// blend-deals.js — the curated deals of Portmanteau Forge.
//
// One deal = two source words and the one real blended word they hide.
// The player never sees the blend or its definition up front: both are the
// reward for forging. The definition is revealed on success and in REVIEW.
export const BLEND_DEALS = [
  { left: 'BREAKFAST', right: 'LUNCH', blend: 'BRUNCH', definition: 'A meal between breakfast and lunch.' },
  { left: 'SMOKE', right: 'FOG', blend: 'SMOG', definition: 'Smoke mixed with fog.' },
  { left: 'MOTOR', right: 'HOTEL', blend: 'MOTEL', definition: 'A hotel for motorists.' },
  { left: 'SPOON', right: 'FORK', blend: 'SPORK', definition: 'A spoon with fork tines.' },
  { left: 'GLAMOUR', right: 'CAMPING', blend: 'GLAMPING', definition: 'Luxury camping under the stars.' },
  { left: 'INFORMATION', right: 'ENTERTAINMENT', blend: 'INFOTAINMENT', definition: 'News presented as entertainment.' },
  { left: 'OXFORD', right: 'CAMBRIDGE', blend: 'OXBRIDGE', definition: 'Oxford and Cambridge universities together.' },
  { left: 'GUESS', right: 'ESTIMATE', blend: 'GUESSTIMATE', definition: 'An estimate based on a guess.' },
  { left: 'EMOTION', right: 'ICON', blend: 'EMOTICON', definition: 'A symbol that shows a feeling.' },
  { left: 'MALICIOUS', right: 'SOFTWARE', blend: 'MALWARE', definition: 'Software made to harm.' },
  { left: 'NET', right: 'CITIZEN', blend: 'NETIZEN', definition: 'A citizen of the internet.' },
  { left: 'DRAMA', right: 'COMEDY', blend: 'DRAMEDY', definition: 'A show that is both drama and comedy.' },
  { left: 'TELEVISION', right: 'MARATHON', blend: 'TELETHON', definition: 'A long TV fundraiser.' },
  { left: 'EDUCATION', right: 'ENTERTAINMENT', blend: 'EDUTAINMENT', definition: 'Learning dressed as entertainment.' },
  { left: 'BROTHER', right: 'ROMANCE', blend: 'BROMANCE', definition: 'A close friendship between men.' },
  { left: 'ADVERTISEMENT', right: 'EDITORIAL', blend: 'ADVERTORIAL', definition: 'An ad written like an article.' },
];

/** How many deals one round plays. */
export const DEALS_PER_ROUND = 6;

/** How many wrong forges one deal survives. */
export const TRIES_PER_DEAL = 2;
