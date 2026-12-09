import { useEffect, useState } from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectTrigger, SelectValue, SelectContent, SelectItem } from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { toast } from "sonner";
import { editTransaction } from "@/lib/ledgerFns";
import { formatCurrency, formatDate } from "@/lib/format";

const EXPENSE_CATEGORIES = ["Food", "Shopping", "Transport", "Education", "Entertainment", "Health", "Bills", "Other"];
const INCOME_CATEGORIES = ["Income", "Salary", "Freelance", "Investments", "Gift", "Other"];
const OTHER_CATEGORIES = ["Deposit", "Withdrawal", "Transfer", "Goals"];

export function TransactionDetailDialog({ open, onClose, transaction, onDone }) {
  const [description, setDescription] = useState("");
  const [category, setCategory] = useState("");
  const [date, setDate] = useState("");
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (!open || !transaction) return;
    setDescription(transaction.description || "");
    setCategory(transaction.category || "Other");
    setDate((transaction.date || "").slice(0, 10));
  }, [open, transaction]);

  if (!transaction) return null;
  const credit = transaction.type === "Income" || transaction.type === "Deposit";
  const catOptions = transaction.type === "Income" ? INCOME_CATEGORIES : transaction.type === "Expense" ? EXPENSE_CATEGORIES : OTHER_CATEGORIES;

  const submit = async () => {
    if (!description.trim()) return toast.error("Enter a description");
    setSubmitting(true);
    try {
      await editTransaction({ data: { id: transaction.id, description: description.trim(), category, date: new Date(date).toISOString() } });
      toast.success("Transaction updated");
      onDone?.();
      onClose();
    } catch (e) {
      toast.error(e.message || "Could not update");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={(o) => !o && onClose()}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>Transaction details</DialogTitle>
          <DialogDescription>Reference {transaction.reference_id}</DialogDescription>
        </DialogHeader>
        <div className="space-y-3">
          <div className="flex items-center justify-between rounded-xl border border-border/60 bg-background/40 px-3 py-2.5">
            <div>
              <p className="text-xs text-muted-foreground">Amount</p>
              <p className={`text-lg font-semibold ${credit ? "text-primary" : "text-danger"}`}>{credit ? "+" : "−"}{formatCurrency(Math.abs(transaction.amount_cents))}</p>
            </div>
            <Badge variant="outline" className="text-muted-foreground">{transaction.type}</Badge>
          </div>
          <div className="space-y-1.5">
            <Label>Description</Label>
            <Input value={description} onChange={(e) => setDescription(e.target.value)} />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1.5">
              <Label>Category</Label>
              <Select value={category} onValueChange={setCategory}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>{catOptions.map((c) => <SelectItem key={c} value={c}>{c}</SelectItem>)}</SelectContent>
              </Select>
            </div>
            <div className="space-y-1.5">
              <Label>Date</Label>
              <Input type="date" value={date} onChange={(e) => setDate(e.target.value)} />
            </div>
          </div>
          <div className="text-xs text-muted-foreground space-y-0.5">
            <p>Account: {transaction.account_name}</p>
            {transaction.related_account_name && <p>Counterpart: {transaction.related_account_name}</p>}
            <p>Recorded: {formatDate(transaction.created_date, { day: "numeric", month: "short", year: "numeric", hour: "2-digit", minute: "2-digit" })}</p>
          </div>
        </div>
        <DialogFooter>
          <Button variant="ghost" onClick={onClose} disabled={submitting}>Close</Button>
          <Button onClick={submit} disabled={submitting} className="glow-emerald">{submitting ? "Saving…" : "Save changes"}</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}