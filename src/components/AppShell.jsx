import { useEffect, useState } from "react";
import { Outlet, useLocation } from "@tanstack/react-router";
import { Sidebar, BottomNav, BrandMark } from "./Sidebar";
import { Moon, Sun } from "lucide-react";
import { getTheme, setTheme } from "@/lib/theme";
import { CURRENCIES, getCurrency, setCurrency } from "@/lib/currency";
import { navItems } from "@/lib/navItems";

export function AppShell() {
  const [collapsed, setCollapsed] = useState(false);
  const [theme, setThemeState] = useState("dark");
  const [currency, setCurrencyState] = useState("INR");
  const { pathname } = useLocation();

  useEffect(() => {
    setCollapsed(localStorage.getItem("finova-sidebar-collapsed") === "1");
    setThemeState(getTheme());
    setCurrencyState(getCurrency());
  }, []);

  const toggleCollapsed = () => {
    const v = !collapsed;
    setCollapsed(v);
    localStorage.setItem("finova-sidebar-collapsed", v ? "1" : "0");
  };
  const toggleTheme = () => {
    const t = theme === "dark" ? "light" : "dark";
    setTheme(t);
    setThemeState(t);
  };
  const changeCurrency = (code) => {
    setCurrency(code);
    setCurrencyState(code);
  };

  const current = navItems.find((i) => (i.to === "/" ? pathname === "/" : pathname.startsWith(i.to)));

  return (
    <div className="min-h-screen bg-background text-foreground">
      <Sidebar collapsed={collapsed} onToggle={toggleCollapsed} />
      <div className={collapsed ? "lg:pl-[76px]" : "lg:pl-[250px]"}>
        <header className="sticky top-0 z-20 flex items-center justify-between gap-3 h-16 px-4 lg:px-6 border-b border-border bg-background/80 backdrop-blur">
          <div className="flex items-center gap-2.5 lg:hidden">
            <BrandMark />
            <span className="font-bold tracking-tight">FINOVA</span>
          </div>
          <h1 className="hidden lg:block text-lg font-semibold">{current?.label ?? "FINOVA"}</h1>
          <div className="flex items-center gap-2">
            <select
              value={currency}
              onChange={(e) => changeCurrency(e.target.value)}
              className="h-9 rounded-lg border border-border bg-transparent px-2 text-sm text-muted-foreground hover:text-foreground focus:outline-none focus:ring-1 focus:ring-ring"
              title="Display currency"
            >
              {CURRENCIES.map((c) => <option key={c.code} value={c.code} className="bg-card text-foreground">{c.code}</option>)}
            </select>
            <button onClick={toggleTheme} className="h-9 w-9 rounded-lg border border-border flex items-center justify-center text-muted-foreground hover:text-foreground hover:bg-muted/60 transition-colors" title="Toggle theme">
              {theme === "dark" ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
            </button>
          </div>
        </header>
        <main className="p-4 lg:p-6 pb-24 lg:pb-10">
          <Outlet />
        </main>
        <BottomNav />
      </div>
    </div>
  );
}