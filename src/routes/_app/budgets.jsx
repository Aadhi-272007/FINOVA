import { createFileRoute } from "@tanstack/react-router";
import { BudgetsPage } from "@/components/finova/BudgetsPage";

export const Route = createFileRoute("/_app/budgets")({
  head: () => ({ meta: [{ title: "Budgets — FINOVA" }, { name: "description", content: "Set monthly limits and track spending by category." }] }),
  component: BudgetsPage,
});