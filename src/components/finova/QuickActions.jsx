import { Link } from "@tanstack/react-router";
import { Button } from "@/components/ui/button";
import { Plus, TrendingDown, ArrowDownLeft, ArrowUpRight, ArrowLeftRight, ListFilter } from "lucide-react";

const ACTIONS = [
  { type: "add_income", label: "Add Income", icon: Plus, variant: "default", glow: true },
  { type: "add_expense", label: "Add Expense", icon: TrendingDown, variant: "outline", danger: true },
  { type: "deposit", label: "Deposit", icon: ArrowDownLeft, variant: "outline" },
  { type: "withdraw", label: "Withdraw", icon: ArrowUpRight, variant: "outline" },
  { type: "transfer", label: "Transfer", icon: ArrowLeftRight, variant: "outline" },
];

export function QuickActions({ onAction }) {
  return (
    <div className="flex flex-wrap gap-2">
      {ACTIONS.map((a) => {
        const Icon = a.icon;
        return (
          <Button
            key={a.type}
            size="sm"
            variant={a.variant}
            onClick={() => onAction?.(a.type)}
            className={
              (a.glow ? "glow-emerald " : "") +
              (a.danger ? "text-danger border-danger/40 hover:bg-danger/10" : "")
            }
          >
            <Icon className="h-4 w-4 mr-1.5" />
            {a.label}
          </Button>
        );
      })}
      <Button asChild size="sm" variant="ghost">
        <Link to="/transactions">
          <ListFilter className="h-4 w-4 mr-1.5" />
          View Transactions
        </Link>
      </Button>
    </div>
  );
}