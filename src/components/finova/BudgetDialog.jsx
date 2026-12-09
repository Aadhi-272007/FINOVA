

import { useEffect, useState } from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectTrigger, SelectValue, SelectContent, SelectItem } from "@/components/ui/select";
import { toast } from "sonner";

import { currentMonthKey, monthLabel } from "@/lib/analytics";
import { saveBudget } from "@/lib/budgetFns";

const CATEGORIES = ["Food", "Shopping", "Transport", "Education", "Entertainment", "Health", "Bills", "Other"];

export function BudgetDialog({ open, onClose, budget, onDone }) {
  const [category, setCategory] = useState("Food");
  const [limit, setLimit] = useState("");
  const [month, setMonth] = useState(currentMonthKey());
  const [submitting, setSubmitting] = useState(false);
  const editing = !!budget;

  useEffect(() => {
    if (!open) return;
    if (budget) {
      setCategory(budget.category);
      setLimit((budget.monthly_limit_cents / 100).toString());
      setMonth(budget.month);
    } else {
      setCategory("Food");
      setLimit("");
      setMonth(currentMonthKey());
    }
  }, [open, budget]);

  const submit = async () => {
    const cents = Math.round((parseFloat(limit) || 0) * 100);
    if (cents <= 0) return toast.error("Enter a valid limit");
    setSubmitting(true);
    try {
      if (editing) {
        await saveBudget({ data: { id: budget.id, category, monthly_limit_cents: cents, month } });
        toast.success("Budget updated");
      } else {
        await saveBudget({ data: { category, monthly_limit_cents: cents, month } });
        toast.success("Budget created");
      }
      onDone?.();
      onClose();
    } catch (e) {
      toast.error(e.message || "Could not save budget");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={(o) => !o && onClose()}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>{editing ? "Edit Budget" : "New Budget"}</DialogTitle>
          <DialogDescription>Set a monthly spending limit for a category.</DialogDescription>
        </DialogHeader>
        <div className="space-y-3">
          <div className="space-y-1.5">
            <Label>Category</Label>
            <Select value={category} onValueChange={setCategory} disabled={editing}>
              <SelectTrigger><SelectValue /></SelectTrigger>
              <SelectContent>{CATEGORIES.map((c) => <SelectItem key={c} value={c}>{c}</SelectItem>)}</SelectContent>
            </Select>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1.5">
              <Label>Monthly limit</Label>
              <Input type="number" min="0" step="0.01" value={limit} onChange={(e) => setLimit(e.target.value)} placeholder="0.00" />
            </div>
            <div className="space-y-1.5">
              <Label>Month</Label>
              <Input type="month" value={month} onChange={(e) => setMonth(e.target.value)} disabled={editing} />
            </div>
          </div>
          <p className="text-xs text-muted-foreground">Tracking {monthLabel(month)} spending from your expense transactions.</p>
        </div>
        <DialogFooter>
          <Button variant="ghost" onClick={onClose} disabled={submitting}>Cancel</Button>
          <Button onClick={submit} disabled={submitting} className="glow-emerald">{submitting ? "Saving…" : "Save"}</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}