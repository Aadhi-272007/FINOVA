const KEY = "finova-theme";

export function getTheme() {
  if (typeof window === "undefined") return "dark";
  return localStorage.getItem(KEY) || "dark";
}

export function applyTheme(theme) {
  if (typeof window === "undefined") return;
  const root = document.documentElement;
  if (theme === "light") root.classList.add("light");
  else root.classList.remove("light");
}

export function setTheme(theme) {
  applyTheme(theme);
  if (typeof window !== "undefined") localStorage.setItem(KEY, theme);
}