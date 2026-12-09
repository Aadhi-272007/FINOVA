import { useEffect, useState } from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectTrigger, SelectValue, SelectContent, SelectItem } from "@/components/ui/select";
import { toast } from "sonner";
import { contributeToGoal } from "@/lib/ledgerFns";
import { Button } from "@/components/ui/button";
import { formatCurrency } from "@/lib/format";

export function GoalContributeDialog({ open, onClose, goal, accounts, onDone }) {
  const [accountId, setAccountId] = useState("");
  const [amount, setAmount] = useState("");
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (!open) return;
    setAccountId(accounts.find((a) => a.status !== "Closed")?.id || "");
    setAmount("");
  }, [open, accounts]);

  const submit = async () => {
    const cents = Math.round((parseFloat(amount) || 0) * 100);
    if (!cents || cents <= 0) return toast.error("Enter a valid amount");
    if (!accountId) return toast.error("Select an account");
    if (!goal) return toast.error("No goal selected");
    setSubmitting(true);
    try {
      const res = await contributeToGoal({ data: { goal_id: goal.id, account_id: accountId, amount_cents: cents, date: new Date().toISOString() } });
      toast.success(res.completed ? "Goal completed! 🎉" : "Contribution added");
      onDone?.();
      onClose();
    } catch (e) {
      toast.error(e.message || "Could not contribute");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={(o) => !o && onClose()}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>Contribute to {goal?.name ?? "Goal"}</DialogTitle>
          <DialogDescription>Move money from an account into this savings goal.</DialogDescription>
        </DialogHeader>
        <div className="space-y-3">
          <div className="space-y-1.5">
            <Label>From account</Label>
            <Select value={accountId} onValueChange={setAccountId}>
              <SelectTrigger><SelectValue placeholder="Select account" /></SelectTrigger>
              <SelectContent>
                {accounts.filter((a) => a.status !== "Closed").map((a) => (
                  <SelectItem key={a.id} value={a.id}>{a.name} · {formatCurrency(a.balance_cents, a.currency)}</SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          <div className="space-y-1.5">
            <Label>Amount</Label>
            <Input type="number" min="0" step="0.01" value={amount} onChange={(e) => setAmount(e.target.value)} placeholder="0.00" />
          </div>
        </div>
        <div className="flex justify-end gap-2 pt-2">
          <Button variant="ghost" onClick={onClose} disabled={submitting}>Cancel</Button>
          <Button onClick={submit} disabled={submitting} className="glow-emerald">{submitting ? "Saving…" : "Contribute"}</Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}