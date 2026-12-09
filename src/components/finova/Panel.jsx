import { Card } from "@/components/ui/card";
import { cn } from "@/lib/utils";

export function Panel({ title, desc, action, icon: Icon, className, children }) {
  return (
    <Card className={cn("bg-card border-border/60 overflow-hidden", className)}>
      {(title || action) && (
        <div className="flex items-center justify-between gap-3 px-5 pt-4">
          <div className="flex items-center gap-2 min-w-0">
            {Icon && <Icon className="h-4 w-4 text-primary shrink-0" />}
            <div className="min-w-0">
              {title && <h3 className="text-base font-semibold text-foreground leading-tight">{title}</h3>}
              {desc && <p className="text-xs text-muted-foreground truncate">{desc}</p>}
            </div>
          </div>
          {action}
        </div>
      )}
      <div className="p-5 pt-4">{children}</div>
    </Card>
  );
}