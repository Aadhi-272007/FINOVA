import { Link, useLocation } from "@tanstack/react-router";
import { navItems } from "@/lib/navItems";
import { cn } from "@/lib/utils";
import { ChevronLeft, ChevronRight, Sparkles } from "lucide-react";

export function BrandMark() {
  return (
    <div className="h-8 w-8 rounded-lg bg-primary/15 border border-primary/30 flex items-center justify-center shrink-0">
      <Sparkles className="h-4 w-4 text-primary" />
    </div>
  );
}

export function Sidebar({ collapsed, onToggle }) {
  const { pathname } = useLocation();
  return (
    <aside
      className={cn(
        "hidden lg:flex fixed inset-y-0 left-0 z-30 flex-col border-r border-border bg-sidebar transition-all duration-300",
        collapsed ? "w-[76px]" : "w-[250px]"
      )}
    >
      <div className="flex items-center gap-2.5 h-16 px-4 border-b border-border">
        <BrandMark />
        {!collapsed && (
          <div className="leading-tight">
            <p className="font-heading font-bold tracking-tight text-lg">FINOVA</p>
            <p className="text-[0.65rem] text-muted-foreground -mt-0.5">Your Money. Your Intelligence.</p>
          </div>
        )}
      </div>
      <nav className="flex-1 py-4 px-2 space-y-1 overflow-y-auto finova-scrollbar">
        {navItems.map((item) => {
          const active = item.to === "/" ? pathname === "/" : pathname.startsWith(item.to);
          const Icon = item.icon;
          return (
            <Link
              key={item.to}
              to={item.to}
              className={cn(
                "group relative flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-colors",
                active ? "text-primary bg-primary/10" : "text-muted-foreground hover:text-foreground hover:bg-sidebar-accent/60"
              )}
              title={collapsed ? item.label : undefined}
            >
              {active && <span className="absolute left-0 top-1/2 -translate-y-1/2 h-6 w-1 rounded-r-full bg-primary" />}
              <Icon className="h-5 w-5 shrink-0" />
              {!collapsed && <span>{item.label}</span>}
            </Link>
          );
        })}
      </nav>
      <div className="border-t border-border p-3">
        <button
          onClick={onToggle}
          className="flex items-center justify-center gap-2 w-full rounded-lg px-3 py-2 text-muted-foreground hover:text-foreground hover:bg-sidebar-accent/60 transition-colors"
        >
          {collapsed ? <ChevronRight className="h-4 w-4" /> : (
            <>
              <ChevronLeft className="h-4 w-4" />
              <span className="text-xs">Collapse</span>
            </>
          )}
        </button>
      </div>
    </aside>
  );
}

export function BottomNav() {
  const { pathname } = useLocation();
  return (
    <nav className="lg:hidden fixed bottom-0 inset-x-0 z-30 border-t border-border bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/80">
      <div className="grid grid-cols-6">
        {navItems.map((item) => {
          const active = item.to === "/" ? pathname === "/" : pathname.startsWith(item.to);
          const Icon = item.icon;
          return (
            <Link
              key={item.to}
              to={item.to}
              className={cn(
                "flex flex-col items-center gap-1 py-2.5 text-[0.62rem] font-medium transition-colors",
                active ? "text-primary" : "text-muted-foreground"
              )}
            >
              <Icon className="h-5 w-5" />
              <span>{item.label}</span>
            </Link>
          );
        })}
      </div>
    </nav>
  );
}