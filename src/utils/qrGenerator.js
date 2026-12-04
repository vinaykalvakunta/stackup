/**
 * QR code generation utilities.
 * Actual QR rendering is done by qrcode.react in the QRCodeDisplay component.
 */

/**
 * Build the participant join URL for a question.
 * Uses window.location.origin to work in both localhost and production.
 * @param {string} joinToken - UUID join token for the question
 * @returns {string} - Full URL for the participant to scan
 */
export function buildJoinUrl(joinToken) {
  return `${window.location.origin}/play/${joinToken}`;
}

/**
 * Default QR code size in pixels.
 */
export const QR_SIZE = 256;
