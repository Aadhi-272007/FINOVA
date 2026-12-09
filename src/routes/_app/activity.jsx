import { createFileRoute } from "@tanstack/react-router";
import { ActivityPage } from "@/components/finova/ActivityPage";

export const Route = createFileRoute("/_app/activity")({
  head: () => ({ meta: [{ title: "Activity — FINOVA" }, { name: "description", content: "A timeline of your account and goal activity." }] }),
  component: ActivityPage,
});