
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Plus, Pencil, Target, CheckCircle2, Archive, History } from "lucide-react";
import { toast } from "sonner";

import { useAsync } from "@/lib/useAsync";
import { fetchGoals, fetchContributions, fetchAccounts } from "@/lib/api";
import { updateGoalStatus } from "@/lib/goalFns";
import { formatCurrency, formatPercent, formatDate } from "@/lib/format";
import { Panel } from "./Panel";
import { EmptyState } from "./EmptyState";
import { GoalDialog } from "./GoalDialog";
import { GoalContributeDialog } from "./GoalContributeDialog";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";

export function GoalsPage() {
  const goals = useAsync(() => fetchGoals(), []);
  const accounts = useAsync(() => fetchAccounts(), []);
  const [editing, setEditing] = useState(null);
  const [creating, setCreating] = useState(false);
  const [contributing, setContributing] = useState(null);
  const [history, setHistory] = useState(null);

  const gls = (goals.data || []).filter((g) => g.status !== "archived");
  const accs = accounts.data || [];

  const refresh = () => { goals.refetch(); accounts.refetch(); };
  const setStatus = async (g, status) => {
    try { await updateGoalStatus({ data: { id: g.id, status } }); toast.success(status === "completed" ? "Goal completed" : status === "archived" ? "Goal archived" : "Goal updated"); goals.refetch(); }
    catch (e) { toast.error(e.message); }
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <p className="text-sm text-muted-foreground">{gls.length} active goal{gls.length === 1 ? "" : "s"}</p>
        <Button onClick={() => setCreating(true)} className="glow-emerald"><Plus className="h-4 w-4 mr-1.5" />New Goal</Button>
      </div>

      {goals.loading && !gls.length ? (
        <Panel><EmptyState icon={Target} title="Loading goals…" /></Panel>
      ) : gls.length === 0 ? (
        <Panel><EmptyState icon={Target} title="No goals yet" description="Set a savings goal and track your progress." action={<Button onClick={() => setCreating(true)} className="glow-emerald"><Plus className="h-4 w-4 mr-1.5" />New Goal</Button>} /></Panel>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
          {gls.map((g) => {
            const p = g.target_amount_cents > 0 ? g.current_amount_cents / g.target_amount_cents : 0;
            const remaining = g.target_amount_cents - g.current_amount_cents;
            const completed = g.status === "completed" || (g.target_amount_cents > 0 && p >= 1);
            return (
              <Panel key={g.id}>
                <div className="flex items-start justify-between">
                  <div>
                    <h3 className="font-semibold">{g.name}</h3>
                    <p className="text-xs text-muted-foreground mt-0.5">by {formatDate(g.target_date)}</p>
                  </div>
                  <Badge variant="outline" className={completed ? "text-primary border-primary/40" : "text-muted-foreground"}>{completed ? "Completed" : "Active"}</Badge>
                </div>
                <div className="flex items-center justify-between mt-3 mb-1.5">
                  <span className="text-sm text-muted-foreground">{formatCurrency(g.current_amount_cents)} of {formatCurrency(g.target_amount_cents)}</span>
                  <span className="text-sm font-semibold text-primary">{formatPercent(p)}</span>
                </div>
                <div className="h-2.5 rounded-full bg-muted/60 overflow-hidden">
                  <div className="h-full rounded-full bg-primary" style={{ width: `${Math.min(p, 1) * 100}%` }} />
                </div>
                <p className="text-xs text-muted-foreground mt-1.5">{g.target_amount_cents <= 0 ? "Target not set" : remaining > 0 ? `${formatCurrency(remaining)} to go` : "Target reached"}</p>
                {g.notes && <p className="text-xs text-muted-foreground mt-2 italic">“{g.notes}”</p>}
                <div className="flex flex-wrap gap-1.5 mt-4 pt-3 border-t border-border/60">
                  {!completed && <Button size="sm" variant="default" className="glow-emerald" onClick={() => setContributing(g)}><Plus className="h-3.5 w-3.5 mr-1" />Contribute</Button>}
                  <Button size="sm" variant="ghost" onClick={() => setHistory(g)}><History className="h-3.5 w-3.5 mr-1" />History</Button>
                  <Button size="sm" variant="ghost" onClick={() => setEditing(g)}><Pencil className="h-3.5 w-3.5 mr-1" />Edit</Button>
                  {!completed && <Button size="sm" variant="ghost" onClick={() => setStatus(g, "completed")}><CheckCircle2 className="h-3.5 w-3.5 mr-1" />Complete</Button>}
                  <Button size="sm" variant="ghost" className="text-muted-foreground" onClick={() => setStatus(g, "archived")}><Archive className="h-3.5 w-3.5 mr-1" />Archive</Button>
                </div>
              </Panel>
            );
          })}
        </div>
      )}

      <GoalDialog open={creating} onClose={() => setCreating(false)} onDone={refresh} />
      <GoalDialog open={!!editing} goal={editing} onClose={() => setEditing(null)} onDone={refresh} />
      {contributing && <GoalContributeDialog open={!!contributing} onClose={() => setContributing(null)} goal={contributing} accounts={accs} onDone={refresh} />}
      {history && <GoalHistoryDialog goal={history} onClose={() => setHistory(null)} />}
    </div>
  );
}

function GoalHistoryDialog({ goal, onClose }) {
  const contributions = useAsync(() => fetchContributions(goal.id), [goal.id]);
  const items = contributions.data || [];
  return (
    <Dialog open onOpenChange={(o) => !o && onClose()}>
      <DialogContent className="sm:max-w-lg">
        <DialogHeader><DialogTitle>Contributions — {goal.name}</DialogTitle></DialogHeader>
        {items.length === 0 ? <EmptyState title="No contributions yet" description="Your contributions will appear here." /> : (
          <ul className="divide-y divide-border/60 max-h-80 overflow-y-auto finova-scrollbar">
            {items.map((c) => (
              <li key={c.id} className="flex items-center justify-between py-2.5 text-sm">
                <div>
                  <p className="font-medium">{formatCurrency(c.amount_cents)}</p>
                  <p className="text-xs text-muted-foreground">{c.account_name} · {formatDate(c.date, { day: "numeric", month: "short", year: "numeric", hour: "2-digit", minute: "2-digit" })}</p>
                </div>
                <span className="text-xs text-muted-foreground">{c.reference_id}</span>
              </li>
            ))}
          </ul>
        )}
        <div className="flex justify-end pt-2"><Button variant="ghost" onClick={onClose}>Close</Button></div>
      </DialogContent>
    </Dialog>
  );
}