import { createFileRoute } from "@tanstack/react-router";
import { OverviewPage } from "@/components/finova/OverviewPage";

export const Route = createFileRoute("/_app/")({
  head: () => ({
    meta: [
      { title: "Overview — FINOVA" },
      { name: "description", content: "Your financial command centre: balance, cash flow, budgets and goals." },
    ],
  }),
  component: () => <OverviewPage />,
});