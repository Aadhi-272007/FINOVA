import { createFileRoute } from "@tanstack/react-router";
import { TransactionsPage } from "@/components/finova/TransactionsPage";

export const Route = createFileRoute("/_app/transactions")({
  head: () => ({ meta: [{ title: "Transactions — FINOVA" }, { name: "description", content: "Search, filter and manage your transaction history." }] }),
  component: TransactionsPage,
});