import { useEffect, useState } from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectTrigger, SelectValue, SelectContent, SelectItem } from "@/components/ui/select";
import { toast } from "sonner";
import { createAccount, updateAccount } from "@/lib/ledgerFns";
import { CURRENCIES, getCurrency } from "@/lib/currency";

const TYPES = ["Savings", "Current", "Cash", "Digital wallet", "Other"];

export function AccountDialog({ open, onClose, account, onDone }) {
  const [name, setName] = useState("");
  const [type, setType] = useState("Savings");
  const [identifier, setIdentifier] = useState("");
  const [currency, setCurrency] = useState("INR");
  const [opening, setOpening] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const editing = !!account;

  useEffect(() => {
    if (!open) return;
    if (account) {
      setName(account.name);
      setType(account.type);
      setIdentifier(account.identifier || "");
      setCurrency(account.currency || "INR");
      setOpening("");
    } else {
      setName("");
      setType("Savings");
      setIdentifier("");
      setCurrency(getCurrency());
      setOpening("");
    }
  }, [open, account]);

  const submit = async () => {
    if (!name.trim()) return toast.error("Enter an account name");
    setSubmitting(true);
    try {
      if (editing) {
        await updateAccount({ data: { id: account.id, name: name.trim(), type, identifier: identifier.trim(), currency } });
        toast.success("Account updated");
      } else {
        await createAccount({ data: { name: name.trim(), type, identifier: identifier.trim(), currency, opening_balance_cents: Math.round((parseFloat(opening) || 0) * 100) } });
        toast.success("Account created");
      }
      onDone?.();
      onClose();
    } catch (e) {
      toast.error(e.message || "Could not save account");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={(o) => !o && onClose()}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>{editing ? "Edit Account" : "New Account"}</DialogTitle>
          <DialogDescription>{editing ? "Update account details." : "Create a new financial account."}</DialogDescription>
        </DialogHeader>
        <div className="space-y-3">
          <div className="space-y-1.5">
            <Label>Account name</Label>
            <Input value={name} onChange={(e) => setName(e.target.value)} placeholder="e.g. Main Savings" />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1.5">
              <Label>Type</Label>
              <Select value={type} onValueChange={setType}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>{TYPES.map((t) => <SelectItem key={t} value={t}>{t}</SelectItem>)}</SelectContent>
              </Select>
            </div>
            <div className="space-y-1.5">
              <Label>Currency</Label>
              <Select value={currency} onValueChange={setCurrency}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>{CURRENCIES.map((c) => <SelectItem key={c.code} value={c.code}>{c.code} — {c.label}</SelectItem>)}</SelectContent>
              </Select>
            </div>
          </div>
          <div className="space-y-1.5">
            <Label>Identifier (optional)</Label>
            <Input value={identifier} onChange={(e) => setIdentifier(e.target.value)} placeholder="e.g. account number / UPI ID" />
          </div>
          {!editing && (
            <div className="space-y-1.5">
              <Label>Opening balance (optional)</Label>
              <Input type="number" min="0" step="0.01" value={opening} onChange={(e) => setOpening(e.target.value)} placeholder="0.00" />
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