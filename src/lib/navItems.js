import { LayoutDashboard, Wallet, ArrowRightLeft, PiggyBank, Target, Activity } from "lucide-react";

export const navItems = [
  { label: "Overview", to: "/", icon: LayoutDashboard },
  { label: "Accounts", to: "/accounts", icon: Wallet },
  { label: "Transactions", to: "/transactions", icon: ArrowRightLeft },
  { label: "Budgets", to: "/budgets", icon: PiggyBank },
  { label: "Goals", to: "/goals", icon: Target },
  { label: "Activity", to: "/activity", icon: Activity },
];