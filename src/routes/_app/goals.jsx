import { createFileRoute } from "@tanstack/react-router";
import { GoalsPage } from "@/components/finova/GoalsPage";

export const Route = createFileRoute("/_app/goals")({
  head: () => ({ meta: [{ title: "Goals — FINOVA" }, { name: "description", content: "Track savings goals and contributions." }] }),
  component: GoalsPage,
});