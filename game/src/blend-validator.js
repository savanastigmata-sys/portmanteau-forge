// blend-validator.js — one pure rule: the forged word must be the deal's
// real blend. Any pair of cuts that spells it counts, so a player who finds
// the word by another cut still forged it.

/**
 * The word a pair of cuts forges: the kept beginning of the left word plus
 * the kept ending of the right word.
 */
export function forgeWord(left, cutLeft, right, cutRight) {
  return left.slice(0, cutLeft) + right.slice(cutRight);
}

/**
 * True when the forged word is the deal's blend. `cutLeft` counts letters
 * kept from the left word (1..left.length-1); `cutRight` counts letters
 * dropped from the right word (1..right.length-1).
 */
export function validateBlend(deal, cutLeft, cutRight) {
  if (!Number.isInteger(cutLeft) || !Number.isInteger(cutRight)) return false;
  if (cutLeft < 1 || cutLeft > deal.left.length - 1) return false;
  if (cutRight < 1 || cutRight > deal.right.length - 1) return false;
  return forgeWord(deal.left, cutLeft, deal.right, cutRight) === deal.blend;
}

/** The cut positions a player may pick on a word of this length. */
export function cutPositions(word) {
  const positions = [];
  for (let cut = 1; cut < word.length; cut += 1) positions.push(cut);
  return positions;
}
