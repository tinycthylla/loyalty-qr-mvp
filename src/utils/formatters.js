/**
 * Utility formatters for points, currency, dates, and QR payload parsing.
 */

export function formatPoints(value, unit = 'pts') {
  const num = Number(value) || 0;
  return `${num.toLocaleString('es-VE')} ${unit}`;
}

export function formatCurrency(amount, symbol = '$') {
  const num = Number(amount) || 0;
  const formatted = Number.isInteger(num) ? num.toString() : num.toFixed(2);
  return `${symbol}${formatted}`;
}

export function formatShortDate(isoDate) {
  if (!isoDate) return '';
  const date = new Date(isoDate);
  return new Intl.DateTimeFormat('es-ES', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  }).format(date);
}

export function formatDateTime(isoDate) {
  if (!isoDate) return '';
  const date = new Date(isoDate);
  return new Intl.DateTimeFormat('es-ES', {
    day: '2-digit',
    month: 'short',
    hour: '2-digit',
    minute: '2-digit',
  }).format(date);
}

export function normalizeQuery(str) {
  return String(str || '')
    .toLowerCase()
    .replace(/[\s\-()]+/g, '')
    .trim();
}

/**
 * Generates a compact, deterministic QR payload string for a customer.
 * Keeps high scan reliability even on low-light phone screens.
 */
export function buildCustomerQrPayload(businessId, memberCode) {
  return `${businessId}|${memberCode}`;
}

/**
 * Extracts a member code or raw lookup key from a scanned QR payload.
 * Supports both structured `business_id|MEMBER_CODE` and plain `VIP-001` or JSON strings.
 */
export function parseScannedQrPayload(rawText) {
  const trimmed = String(rawText || '').trim();
  if (!trimmed) return '';

  if (trimmed.includes('|')) {
    const parts = trimmed.split('|');
    return parts[parts.length - 1].trim();
  }

  if (trimmed.startsWith('{')) {
    try {
      const parsed = JSON.parse(trimmed);
      return String(parsed.member_code || parsed.code || parsed.phone || '').trim();
    } catch {
      return trimmed;
    }
  }

  return trimmed;
}

export function generateEntityId(prefix) {
  const rand = Math.random().toString(36).slice(2, 8);
  return `${prefix}_${Date.now().toString(36)}_${rand}`;
}
