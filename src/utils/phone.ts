/**
 * Strips non-dialable characters from a phone number while keeping leading '+'.
 */
export function cleanPhone(phone?: string | null): string {
  if (!phone) return '';
  return phone.replace(/[^0-9+]/g, '');
}

/**
 * Formats a Sri Lankan phone number for wa.me links (replaces leading '0' with '94').
 */
export function formatSriLankaWhatsAppNumber(phone?: string | null): string {
  const raw = cleanPhone(phone);
  if (!raw) return '';
  const digits = raw.replace(/\+/g, '');
  if (digits.startsWith('0')) {
    return `94${digits.slice(1)}`;
  }
  return digits;
}

/**
 * Builds a wa.me link with an optional pre-filled UTF-8 message.
 */
export function buildWhatsAppUrl(phone?: string | null, message?: string): string {
  const formatted = formatSriLankaWhatsAppNumber(phone);
  if (!formatted) return '#';
  if (!message) return `https://wa.me/${formatted}`;
  return `https://wa.me/${formatted}?text=${encodeURIComponent(message)}`;
}
