import { getCurrency, currencyMeta } from "./currency";

export function formatCurrency(cents, currency) {
  currency = currency || getCurrency();
  const meta = currencyMeta(currency);
  const value = (Number(cents) || 0) / 100;
  try {
    return new Intl.NumberFormat(meta.locale, { style: "currency", currency, maximumFractionDigits: 2 }).format(value);
  } catch {
    return `${meta.symbol}${value.toFixed(2)}`;
  }
}

export function formatCompactCurrency(cents, currency) {
  currency = currency || getCurrency();
  const meta = currencyMeta(currency);
  const v = Number(cents) || 0;
  const sign = v < 0 ? "-" : "";
  const abs = Math.abs(v);
  const sym = meta.symbol;
  if (abs >= 10000000) return `${sign}${sym}${(abs / 10000000).toFixed(2)}Cr`;
  if (abs >= 100000) return `${sign}${sym}${(abs / 100000).toFixed(2)}L`;
  if (abs >= 1000) return `${sign}${sym}${(abs / 1000).toFixed(1)}k`;
  return formatCurrency(v, currency);
}

export function formatPercent(frac, digits = 1) {
  return `${(Number(frac) * 100).toFixed(digits)}%`;
}

export function formatDate(date, opts = { day: "numeric", month: "short", year: "numeric" }) {
  const d = new Date(date);
  if (isNaN(d)) return "—";
  return d.toLocaleDateString("en-IN", opts);
}

export function formatDateTime(date) {
  const d = new Date(date);
  if (isNaN(d)) return "—";
  return d.toLocaleString("en-IN", { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" });
}

export function formatMonthLabel(ym) {
  if (!ym) return "—";
  const [y, m] = ym.split("-").map(Number);
  return new Date(y, m - 1, 1).toLocaleDateString("en-IN", { month: "short" });
}

export function monthKey(date = new Date()) {
  const d = new Date(date);
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}`;
}

export function relativeTime(date) {
  const d = new Date(date);
  if (isNaN(d)) return "—";
  const diff = Date.now() - d.getTime();
  const day = 86400000;
  if (diff < 60000) return "just now";
  if (diff < 3600000) return `${Math.floor(diff / 60000)}m ago`;
  if (diff < day) return `${Math.floor(diff / 3600000)}h ago`;
  if (diff < 7 * day) return `${Math.floor(diff / day)}d ago`;
  return formatDate(d);
}