import { useEffect, useState } from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { ArrowDownLeft, ArrowUpRight, ArrowLeftRight } from "lucide-react";
import { formatCurrency, formatDate } from "@/lib/format";
import { EmptyState } from "./EmptyState";
import { fetchLedger } from "@/lib/api";
import { useAsync } from "@/lib/useAsync";

export function AccountDetailDialog({ open, onClose, account }) {
  const ledger = useAsync(() => (account ? fetchLedger(account.id) : Promise.resolve([])), [account?.id, open]);
  useEffect(() => { if (open) ledger.refetch(); }, [open]); // eslint-disable-line

  if (!account) return null;
  const entries = ledger.data || [];
  return (
    <Dialog open={open} onOpenChange={(o) => !o && onClose()}>
      <DialogContent className="sm:max-w-lg">
        <DialogHeader>
          <DialogTitle>{account.name}</DialogTitle>
        </DialogHeader>
        <div className="space-y-3">
          <div className="flex items-center justify-between rounded-xl border border-border/60 bg-background/40 px-4 py-3">
            <div>
              <p className="text-xs text-muted-foreground">Current balance</p>
              <p className="text-2xl font-semibold">{formatCurrency(account.balance_cents, account.currency)}</p>
            </div>
            <Badge variant="outline">{account.type}</Badge>
          </div>
          <div>
            <p className="text-sm font-medium mb-2">Ledger history</p>
            {entries.length === 0 ? (
              <EmptyState title="No ledger entries" description="Activity for this account will appear here." />
            ) : (
              <ul className="divide-y divide-border/60 max-h-72 overflow-y-auto finova-scrollbar">
                {entries.map((e) => (
                  <li key={e.id} className="flex items-center justify-between py-2.5 text-sm">
                    <div className="min-w-0">
                      <p className="font-medium truncate">{e.description || e.type}</p>
                      <p className="text-xs text-muted-foreground">{formatDate(e.date, { day: "numeric", month: "short", year: "numeric", hour: "2-digit", minute: "2-digit" })} · {e.reference_id}</p>
                    </div>
                    <div className="text-right">
                      {e.credit_cents > 0 ? (
                        <p className="text-primary font-medium flex items-center gap-1 justify-end"><ArrowDownLeft className="h-3 w-3" />{formatCurrency(e.credit_cents, account.currency)}</p>
                      ) : (
                        <p className="text-danger font-medium flex items-center gap-1 justify-end"><ArrowUpRight className="h-3 w-3" />{formatCurrency(e.debit_cents, account.currency)}</p>
                      )}
                      <p className="text-xs text-muted-foreground">Bal {formatCurrency(e.balance_after_cents, account.currency)}</p>
                    </div>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </div>
        <div className="flex justify-end pt-2">
          <Button variant="ghost" onClick={onClose}>Close</Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}