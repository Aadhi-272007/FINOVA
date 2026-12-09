
import { useEffect, useState } from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { toast } from "sonner";
import { saveGoal } from "@/lib/goalFns";

export function GoalDialog({ open, onClose, goal, onDone }) {
  const [name, setName] = useState("");
  const [target, setTarget] = useState("");
  const [targetDate, setTargetDate] = useState("");
  const [notes, setNotes] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const editing = !!goal;

  useEffect(() => {
    if (!open) return;
    if (goal) {
      setName(goal.name);
      setTarget((goal.target_amount_cents / 100).toString());
      setTargetDate((goal.target_date || "").slice(0, 10));
      setNotes(goal.notes || "");
    } else {
      setName("");
      setTarget("");
      const d = new Date();
      d.setFullYear(d.getFullYear() + 1);
      setTargetDate(d.toISOString().slice(0, 10));
      setNotes("");
    }
  }, [open, goal]);

  const submit = async () => {
    const cents = Math.round((parseFloat(target) || 0) * 100);
    if (!name.trim()) return toast.error("Enter a goal name");
    if (cents <= 0) return toast.error("Enter a valid target amount");
    if (!targetDate) return toast.error("Choose a target date");
    setSubmitting(true);
    try {
      if (editing) {
        await saveGoal({ data: { id: goal.id, name: name.trim(), target_amount_cents: cents, target_date: targetDate, notes } });
        toast.success("Goal updated");
      } else {
        await saveGoal({ data: { name: name.trim(), target_amount_cents: cents, target_date: targetDate, notes } });
        toast.success("Goal created");
      }
      onDone?.();
      onClose();
    } catch (e) {
      toast.error(e.message || "Could not save goal");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={(o) => !o && onClose()}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>{editing ? "Edit Goal" : "New Goal"}</DialogTitle>
          <DialogDescription>Set a savings target to work toward.</DialogDescription>
        </DialogHeader>
        <div className="space-y-3">
          <div className="space-y-1.5">
            <Label>Goal name</Label>
            <Input value={name} onChange={(e) => setName(e.target.value)} placeholder="e.g. Emergency Fund" />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1.5">
              <Label>Target amount</Label>
              <Input type="number" min="0" step="0.01" value={target} onChange={(e) => setTarget(e.target.value)} placeholder="0.00" />
            </div>
            <div className="space-y-1.5">
              <Label>Target date</Label>
              <Input type="date" value={targetDate} onChange={(e) => setTargetDate(e.target.value)} />
            </div>
          </div>
          <div className="space-y-1.5">
            <Label>Notes (optional)</Label>
            <Input value={notes} onChange={(e) => setNotes(e.target.value)} placeholder="Why this goal matters" />
          </div>
        </div>
        <DialogFooter>
          <Button variant="ghost" onClick={onClose} disabled={submitting}>Cancel</Button>
          <Button onClick={submit} disabled={submitting} className="glow-emerald">{submitting ? "Saving…" : "Save"}</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}