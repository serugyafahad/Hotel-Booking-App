export function toLocalISODate(date = new Date()) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

export function addDays(isoDate, days) {
  const [year, month, day] = isoDate.split('-').map(Number);
  const date = new Date(year, month - 1, day + days);
  return toLocalISODate(date);
}

export function getNightCount(checkIn, checkOut) {
  if (!checkIn || !checkOut) return 0;
  const start = new Date(`${checkIn}T00:00:00`);
  const end = new Date(`${checkOut}T00:00:00`);
  if (Number.isNaN(start.getTime()) || Number.isNaN(end.getTime()) || end <= start) return 0;
  return Math.round((end - start) / 86400000);
}

export function validateStayDates(checkIn, checkOut, today = toLocalISODate()) {
  if (!checkIn || !checkOut) return 'Choose both check-in and check-out dates.';
  if (checkIn < today) return 'Check-in cannot be in the past.';
  if (getNightCount(checkIn, checkOut) < 1) return 'Check-out must be at least one night after check-in.';
  return '';
}

export function calculateStayPrice(nightlyRate, nights) {
  const safeRate = Number.isFinite(Number(nightlyRate)) ? Math.max(0, Number(nightlyRate)) : 0;
  const safeNights = Number.isInteger(Number(nights)) ? Math.max(0, Number(nights)) : 0;
  const subtotal = Math.round((safeRate * safeNights) * 100) / 100;
  return { subtotal, total: subtotal };
}

export function formatCurrency(amount, currency = 'USD', locale) {
  try {
    return new Intl.NumberFormat(locale, {
      style: 'currency',
      currency,
      maximumFractionDigits: ['UGX', 'JPY', 'RWF', 'TZS', 'KES'].includes(currency) ? 0 : 2
    }).format(Number(amount) || 0);
  } catch {
    return new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD', maximumFractionDigits: 2 }).format(Number(amount) || 0);
  }
}

export function formatStayDate(isoDate, locale = 'en') {
  if (!isoDate) return '—';
  const date = new Date(`${isoDate}T00:00:00`);
  if (Number.isNaN(date.getTime())) return '—';
  return new Intl.DateTimeFormat(locale, { day: 'numeric', month: 'short', year: 'numeric' }).format(date);
}

export function createBookingReference(propertyId, randomId) {
  const id = randomId || (globalThis.crypto?.randomUUID?.() ?? `${Date.now()}-${Math.random().toString(36).slice(2)}`);
  return `HZN-${String(propertyId).padStart(2, '0')}-${id.replace(/-/g, '').slice(0, 8).toUpperCase()}`;
}

export function getBookingStatusLabel(status) {
  return ({
    request_received: 'Request received',
    confirmed: 'Confirmed',
    cancelled: 'Cancelled',
    completed: 'Completed'
  })[status] || 'Status pending';
}

export function convertCurrencyFromUSD(amount, currency = 'USD', rates = { USD: 1 }) {
  const numericAmount = Number(amount);
  const rate = Number(rates?.[currency]);
  if (!Number.isFinite(numericAmount) || !Number.isFinite(rate) || rate <= 0) {
    return { amount: Number.isFinite(numericAmount) ? numericAmount : 0, currency: 'USD' };
  }
  return { amount: Math.round(numericAmount * rate * 100) / 100, currency };
}
