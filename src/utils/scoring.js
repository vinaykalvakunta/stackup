/**
 * Client-side scoring utilities (display-only).
 * Actual score calculation is performed server-side by the Postgres trigger.
 */

/**
 * Calculate points for a given answer.
 * @param {boolean} isCorrect
 * @param {boolean} isBonus
 * @returns {number}
 */
export function calculatePoints(isCorrect, isBonus) {
  return isCorrect ? (isBonus ? 20 : 10) : 0;
}

/**
 * Find the 1-based rank of a participant in the leaderboard.
 * Leaderboard is expected to be sorted by total_score DESC already.
 * @param {Array} leaderboard - Array of participant objects with total_score
 * @param {string} participantId - UUID of the participant
 * @returns {number} - 1-based rank, or -1 if not found
 */
export function getRank(leaderboard, participantId) {
  const sorted = [...leaderboard].sort((a, b) => b.total_score - a.total_score);
  const index = sorted.findIndex((p) => p.id === participantId);
  return index === -1 ? -1 : index + 1;
}

/**
 * Format a score for display.
 * Returns '+N' for positive values and '0' for zero.
 * @param {number} score
 * @returns {string}
 */
export function formatScore(score) {
  if (score <= 0) return '0';
  return `+${score}`;
}

/**
 * Get the top three participants from the leaderboard.
 * @param {Array} leaderboard - Sorted leaderboard array
 * @returns {Array} - Up to 3 participants
 */
export function getTopThree(leaderboard) {
  return leaderboard.slice(0, 3);
}

/**
 * Medal colors for the winners podium (0=gold, 1=silver, 2=bronze).
 */
export const MEDAL_COLORS = {
  0: '#FFD700',
  1: '#C0C0C0',
  2: '#CD7F32'
};
