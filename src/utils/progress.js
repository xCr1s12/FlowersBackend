export const XP_PER_LEVEL = 100;

export function getLevelFromXp(xpTotal) {
  return Math.floor(xpTotal / XP_PER_LEVEL) + 1;
}
