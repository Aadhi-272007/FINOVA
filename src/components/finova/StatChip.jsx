import { ArrowUpRight, ArrowDownRight } from "lucide-react";
import { cn } from "@/lib/utils";

export function StatChip({ label, value, sub, trend }) {
  const positive = trend >= 0;
  return (
    <div className="rounded-xl border border-border/60 bg-background/40 px-4 py-3">
      <p className="text-[0.7rem] uppercase tracking-[0.06em] text-muted-foreground font-medium">{label}</p>
      <p className="mt-1 text-lg font-semibold text-foreground">{value}</p>
      {sub && (
        <p className={cn("mt-0.5 text-xs flex items-center gap-1", positive ? "text-primary" : "text-danger")}>
          {positive ? <ArrowUpRight className="h-3 w-3" /> : <ArrowDownRight className="h-3 w-3" />}
          {sub}
        </p>
      )}
    </div>
  );
}