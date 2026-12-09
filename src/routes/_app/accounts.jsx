import { createFileRoute } from "@tanstack/react-router";
import { AccountsPage } from "@/components/finova/AccountsPage";

export const Route = createFileRoute("/_app/accounts")({
  head: () => ({ meta: [{ title: "Accounts — FINOVA" }, { name: "description", content: "Create and manage your financial accounts." }] }),
  component: AccountsPage,
});