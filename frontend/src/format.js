export function formatTime(value) {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return value;
  return date.toLocaleString([], { dateStyle: 'medium', timeStyle: 'short' });
}

export function formatMoney(amount) {
  return `৳${Number(amount).toLocaleString()}`;
}