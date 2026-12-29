export const capitalize = (text) => text[0].toUpperCase() + text.slice(1);

export const escapeHtml = (value) =>
  String(value).replace(/[&<>"']/g, (char) => `&#${char.charCodeAt(0)};`);

/** Noon avoids a date moving to the previous day in other time zones. */
export const toDate = (isoDate) => new Date(`${isoDate}T12:00`);

const format = (isoDate, options) => toDate(isoDate).toLocaleDateString('en-GB', options);

export const formatDate = (isoDate) =>
  format(isoDate, { weekday: 'short', day: 'numeric', month: 'short', year: 'numeric' });
export const formatShortDate = (isoDate) =>
  format(isoDate, { weekday: 'short', day: 'numeric', month: 'short' });
export const formatMonthYear = (isoDate) => format(isoDate, { month: 'long', year: 'numeric' });
