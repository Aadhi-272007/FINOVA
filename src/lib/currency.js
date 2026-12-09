const KEY = "finova-currency";

export const CURRENCIES = [
  { code: "INR", symbol: "₹", locale: "en-IN", label: "Indian Rupee" },
  { code: "USD", symbol: "$", locale: "en-US", label: "US Dollar" },
  { code: "EUR", symbol: "€", locale: "en-IE", label: "Euro" },
  { code: "GBP", symbol: "£", locale: "en-GB", label: "British Pound" },
  { code: "AED", symbol: "AED", locale: "en-AE", label: "UAE Dirham" },
  { code: "AUD", symbol: "A$", locale: "en-AU", label: "Australian Dollar" },
  { code: "CAD", symbol: "C$", locale: "en-CA", label: "Canadian Dollar" },
  { code: "SGD", symbol: "S$", locale: "en-SG", label: "Singapore Dollar" },
];

export function getCurrency() {
  if (typeof window === "undefined") return "INR";
  return localStorage.getItem(KEY) || "INR";
}

export function setCurrency(code) {
  if (typeof window !== "undefined") localStorage.setItem(KEY, code);
}

export function currencyMeta(code) {
  return CURRENCIES.find((c) => c.code === code) || CURRENCIES[0];
}