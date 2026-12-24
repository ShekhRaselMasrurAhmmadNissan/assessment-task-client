"use client";

import { useEffect, useState } from "react";
import { Check, X } from "lucide-react";
import { api } from "@/lib/api";
import type { Enrollment } from "@/lib/types";
import { Button } from "@/components/ui/button";
import { EnrollmentRow } from "@/components/enrollments/enrollment-row";
import { EmptyState, ErrorState, PageHeader, Spinner, TableSkeleton } from "@/components/common/states";
import { Pagination } from "@/components/common/pagination";
import { toast } from "sonner";
import { ConfirmDialog } from "@/components/common/confirm-dialog";

const NEXT_ACTIONS: Record<string, { label: string; status: string; variant?: "default" | "outline" }[]> = {
  Paid: [{ label: "Approve student", status: "Approved" }],
  Approved: [{ label: "Mark completed", status: "Completed" }],
  Pending: [],
  Completed: [],
  Cancelled: [],
};

export default function InstructorStudentsPage() {
  const [items, setItems] = useState<Enrollment[]>([]);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [status, setStatus] = useState("all");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [busyId, setBusyId] = useState("");
  const [cancelTarget, setCancelTarget] = useState<Enrollment | null>(null);

  const load = async () => {
    setLoading(true);
    setError("");
    try {
      const res = await api.enrollments.list({ status: status !== "all" ? status : undefined, page, limit: 10 });
      setItems(res.items);
      setTotalPages(res.totalPages);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not load students");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [page, status]);

  const act = async (enrollment: Enrollment, nextStatus: string) => {
    setBusyId(enrollment.id);
    try {
      await api.enrollments.updateStatus(enrollment.id, nextStatus);
      toast.success(`Enrollment updated to ${nextStatus}`);
      await load();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Update failed");
    } finally {
      setBusyId("");
    }
  };

  const cancelEnrollment = async () => {
    if (!cancelTarget) return;
    const target = cancelTarget;
    setCancelTarget(null);
    await act(target, "Cancelled");
  };

  const selectCls =
    "flex h-10 rounded-md border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-3 py-2 text-sm shadow-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500";

  return (
    <div>
      <PageHeader
        title="Enrolled students"
        subtitle="Students in your courses — approve them after payment"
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
        <EmptyState title="No students yet" message="When students enroll in your courses, they will appear here." />
      ) : (
        <>
          <div className="space-y-3">
            {items.map((e) => (
              <EnrollmentRow
                key={e.id}
                enrollment={e}
                showStudent
                action={
                  <span className="flex flex-wrap gap-2">
                    {(NEXT_ACTIONS[e.status] || []).map((a) => (
                      <Button key={a.status} size="sm" disabled={busyId === e.id} onClick={() => act(e, a.status)}>
                        {busyId === e.id ? <Spinner /> : <Check />} {a.label}
                      </Button>
                    ))}
                    {e.status !== "Cancelled" && e.status !== "Completed" && (
                      <Button size="sm" variant="outline" className="text-rose-600 dark:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-500/10 hover:text-rose-700 dark:hover:text-rose-300 dark:hover:bg-rose-500/10" disabled={busyId === e.id} onClick={() => setCancelTarget(e)}>
                        <X /> Cancel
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
        description={
          cancelTarget
            ? `${cancelTarget.student.name}'s enrollment in “${cancelTarget.course.title}” will be cancelled.`
            : undefined
        }
        confirmLabel="Cancel enrollment"
        destructive
        onConfirm={cancelEnrollment}
      />
    </div>
  );
}
