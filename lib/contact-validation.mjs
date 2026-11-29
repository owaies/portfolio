const MAX_EMAIL_BYTES = 254
const encoder = new TextEncoder()

/**
 * Check the encoded email size used by SMTP-compatible address limits.
 * @param {unknown} value
 * @returns {value is string}
 */
export function isEmailWithinByteLimit(value) {
  return typeof value === 'string' && encoder.encode(value).byteLength <= MAX_EMAIL_BYTES
}
