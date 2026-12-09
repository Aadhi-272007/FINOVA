import { useEffect, useState } from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectTrigger, SelectValue, SelectContent, SelectItem } from "@/components/ui/select";
import { toast } from "sonner";
import { recordTransaction } from "@/lib/ledgerFns";

const EXPENSE_CATEGORIES = ["Food", "Shopping", "Transport", "Education", "Entertainment", "Health", "Bills", "Other"];
const INCOME_CATEGORIES = ["Income", "Salary", "Freelance", "Investments", "Gift", "Other"];
const TYPE_LABEL = { add_income: "Add Income", add_expense: "Add Expense", deposit: "Deposit", withdraw: "Withdraw", transfer: "Transfer" };
const PRESET_TO_TX = { add_income: "Income", add_expense: "Expense", deposit: "Deposit", withdraw: "Withdrawal", transfer: "Transfer" };
const TX_TO_LABEL = { Income: "Add Income", Expense: "Add Expense", Deposit: "Deposit", Withdrawal: "Withdraw", Transfer: "Transfer" };

export function MoneyDialog({ open, onClose, type, accounts, presetAccountId, onDone }) {
  const [txType, setTxType] = useState(type ? PRESET_TO_TX[type] : "Expense");
  const [accountId, setAccountId] = useState("");
  const [relatedAccountId, setRelatedAccountId] = useState("");
  const [amount, setAmount] = useState("");
  const [description, setDescription] = useState("");
  const [category, setCategory] = useState("Food");
  const [date, setDate] = useState(new Date().toISOString().slice(0, 10));
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (!open) return;
    const t = type ? PRESET_TO_TX[type] : "Expense";
    setTxType(t);
    setAccountId(presetAccountId || accounts.find((a) => a.status !== "Closed")?.id || "");
    setRelatedAccountId(accounts.find((a) => a.status !== "Closed" && a.id !== presetAccountId)?.id || "");
    setAmount("");
    setDescription("");
    setCategory(t === "Income" ? "Income" : "Food");
    setDate(new Date().toISOString().slice(0, 10));
  }, [open, type, presetAccountId, accounts]);

  const isTransfer = txType === "Transfer";
  const showCategory = txType === "Income" || txType === "Expense";
  const openAccounts = accounts.filter((a) => a.status !== "Closed");

  const submit = async () => {
    const cents = Math.round((parseFloat(amount) || 0) * 100);
    if (!cents || cents <= 0) return toast.error("Enter a valid amount");
    if (!accountId) return toast.error("Select an account");
    if (isTransfer && !relatedAccountId) return toast.error("Select a destination account");
    if (isTransfer && relatedAccountId === accountId) return toast.error("Choose a different destination account");
    if (!description.trim()) return toast.error("Enter a description");
    setSubmitting(true);
    try {
      await recordTransaction({
        data: {
          type: txType,
          account_id: accountId,
          amount_cents: cents,
          description: description.trim(),
          category: isTransfer ? "Transfer" : showCategory ? category : txType,
          date: new Date(date).toISOString(),
          related_account_id: isTransfer ? relatedAccountId : undefined,
        },
      });
      toast.success(`${TX_TO_LABEL[txType]} recorded`);
      onDone?.();
      onClose();
    } catch (e) {
      toast.error(e.message || "Could not record transaction");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={(o) => !o && onClose()}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>{type ? TYPE_LABEL[type] : "Add Transaction"}</DialogTitle>
          <DialogDescription>Record a money movement against one of your accounts.</DialogDescription>
        </DialogHeader>
        <div className="space-y-3">
          {!type && (
            <div className="space-y-1.5">
              <Label>Type</Label>
              <Select value={txType} onValueChange={setTxType}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>
                  {["Income", "Expense", "Deposit", "Withdrawal", "Transfer"].map((t) => (
                    <SelectItem key={t} value={t}>{t}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          )}
          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1.5">
              <Label>{isTransfer ? "From" : "Account"}</Label>
              <Select value={accountId} onValueChange={setAccountId}>
                <SelectTrigger><SelectValue placeholder="Select account" /></SelectTrigger>
                <SelectContent>
                  {openAccounts.map((a) => <SelectItem key={a.id} value={a.id}>{a.name}</SelectItem>)}
                </SelectContent>
              </Select>
            </div>
            {isTransfer && (
              <div className="space-y-1.5">
                <Label>To</Label>
                <Select value={relatedAccountId} onValueChange={setRelatedAccountId}>
                  <SelectTrigger><SelectValue placeholder="Select account" /></SelectTrigger>
                  <SelectContent>
                    {openAccounts.map((a) => <SelectItem key={a.id} value={a.id}>{a.name}</SelectItem>)}
                  </SelectContent>
                </Select>
              </div>
            )}
            {!isTransfer && (
              <div className="space-y-1.5">
                <Label>Amount</Label>
                <Input type="number" min="0" step="0.01" value={amount} onChange={(e) => setAmount(e.target.value)} placeholder="0.00" />
              </div>
            )}
          </div>
          {isTransfer && (
            <div className="space-y-1.5">
              <Label>Amount</Label>
              <Input type="number" min="0" step="0.01" value={amount} onChange={(e) => setAmount(e.target.value)} placeholder="0.00" />
            </div>
          )}
          <div className="space-y-1.5">
            <Label>Description</Label>
            <Input value={description} onChange={(e) => setDescription(e.target.value)} placeholder="e.g. Grocery run" />
          </div>
          {showCategory && (
            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1.5">
                <Label>Category</Label>
                <Select value={category} onValueChange={setCategory}>
                  <SelectTrigger><SelectValue /></SelectTrigger>
                  <SelectContent>
                    {(txType === "Income" ? INCOME_CATEGORIES : EXPENSE_CATEGORIES).map((c) => (
                      <SelectItem key={c} value={c}>{c}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-1.5">
                <Label>Date</Label>
                <Input type="date" value={date} onChange={(e) => setDate(e.target.value)} />
              </div>
            </div>
          )}
          {!showCategory && (
            <div className="space-y-1.5">
              <Label>Date</Label>
              <Input type="date" value={date} onChange={(e) => setDate(e.target.value)} />
            </div>
          )}
        </div>
        <DialogFooter>
          <Button variant="ghost" onClick={onClose} disabled={submitting}>Cancel</Button>
          <Button onClick={submit} disabled={submitting} className="glow-emerald">{submitting ? "Saving…" : "Save"}</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}