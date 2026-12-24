"use client";

import { Suspense, useEffect, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { CreditCard, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { api } from "@/lib/api";
import type { Enrollment } from "@/lib/types";
import { Button } from "@/components/ui/button";
import { EnrollmentRow } from "@/components/enrollments/enrollment-row";
import { EmptyState, ErrorState, PageHeader, Spinner, TableSkeleton } from "@/components/common/states";
import { Pagination } from "@/components/common/pagination";
import { ConfirmDialog } from "@/components/common/confirm-dialog";
import { InvoiceButton } from "@/components/invoices/invoice-button";

function EnrollmentsInner() {
  const params = useSearchParams();
  const justPaid = params.get("paid") === "1";
  const [items, setItems] = useState<Enrollment[]>([]);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [status, setStatus] = useState("all");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [busyId, setBusyId] = useState("");
  const [cancelTarget, setCancelTarget] = useState<Enrollment | null>(null);

  useEffect(() => {
    if (justPaid) {
      toast.success("Payment confirmed", {
        description: "Your enrollment is now Paid. Your instructor will approve it next.",
      });
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const load = async () => {
    setLoading(true);
    setError("");
    try {
      const res = await api.enrollments.list({ status: status !== "all" ? status : undefined, page, limit: 10 });
      setItems(res.items);
      setTotalPages(res.totalPages);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not load enrollments");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [page, status]);

  const cancel = async () => {
    if (!cancelTarget) return;
    const target = cancelTarget;
    setCancelTarget(null);
    setBusyId(target.id);
    try {
      await api.enrollments.updateStatus(target.id, "Cancelled");
      toast.success("Enrollment cancelled");
      await load();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Could not cancel enrollment");
    } finally {
      setBusyId("");
    }
  };

  const selectCls =
    "flex h-10 rounded-md border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-3 py-2 text-sm shadow-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500";

  return (
    <div>
      <PageHeader
        title="My enrollments"
        subtitle="Your booking history with payment status"
        action={
          <select aria-label="Filter by status" className={selectCls} value={status} onChange={(e) => { setStatus(e.target.value); setPage(1); }}>
            <option value="all">All statuses</option>
            {["Pending", "Paid", "Approved", "Completed", "Cancelled"].map((s) => (
              <option key={s} value={s}>{s}</option>
            ))}
          </select>
        }
      />

      {loading ? (
        <TableSkeleton rows={5} />
      ) : error ? (
        <ErrorState message={error} onRetry={load} />
      ) : items.length === 0 ? (
        <EmptyState
          title="No enrollments found"
          message={status === "all" ? "You have not enrolled in any course yet." : `No enrollments with status “${status}”.`}
          action={
            <Button asChild size="sm">
              <Link href="/courses">Browse courses</Link>
            </Button>
          }
        />
      ) : (
        <>
          <div className="space-y-3">
            {items.map((e) => (
              <EnrollmentRow
                key={e.id}
                enrollment={e}
                action={
                  <span className="flex items-center gap-2">
                    {e.paymentStatus === "paid" && <InvoiceButton enrollment={e} />}
                    {e.paymentStatus === "pending" && e.status !== "Cancelled" && (
                      <Button asChild size="sm">
                        <Link href={`/checkout?enrollmentId=${e.id}`}>
                          <CreditCard /> Pay now
                        </Link>
                      </Button>
                    )}
                    {(e.status === "Pending" || e.status === "Paid") && (
                      <Button size="sm" variant="outline" className="text-rose-600 dark:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-500/10 hover:text-rose-700 dark:hover:text-rose-300 dark:hover:bg-rose-500/10" disabled={busyId === e.id} onClick={() => setCancelTarget(e)}>
                        {busyId === e.id ? <Spinner /> : <Trash2 />} Cancel
                      </Button>
                    )}
                  </span>
                }
              />
            ))}
          </div>
          <Pagination page={page} totalPages={totalPages} onChange={setPage} />
        </>
      )}

      <ConfirmDialog
        open={!!cancelTarget}
        onOpenChange={(o) => !o && setCancelTarget(null)}
        title="Cancel this enrollment?"
        description="This cannot be undone from here."
        confirmLabel="Cancel enrollment"
        destructive
        onConfirm={cancel}
      />
    </div>
  );
}

export default function StudentEnrollmentsPage() {
  return (
    <Suspense fallback={<TableSkeleton rows={5} />}>
      <EnrollmentsInner />
    </Suspense>
  );
}
