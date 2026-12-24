"use client";

import { useEffect, useState } from "react";
import { DollarSign } from "lucide-react";
import { api } from "@/lib/api";
import type { Enrollment } from "@/lib/types";
import { EnrollmentRow, StatusBadge } from "@/components/enrollments/enrollment-row";
import { EmptyState, ErrorState, PageHeader, TableSkeleton } from "@/components/common/states";
import { Pagination } from "@/components/common/pagination";
import { formatPrice } from "@/lib/utils";
import { InvoiceButton } from "@/components/invoices/invoice-button";

export default function AdminPaymentsPage() {
  const [items, setItems] = useState<Enrollment[]>([]);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const load = async () => {
    setLoading(true);
    setError("");
    try {
      const res = await api.enrollments.list({ page, limit: 10 });
      // Admin sees every enrollment; this page highlights payments.
      setItems(res.items);
      setTotalPages(res.totalPages);
      setTotal(res.total);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not load payments");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [page]);

  const paidItems = items.filter((i) => i.paymentStatus === "paid");
  const paidOnPage = paidItems.reduce((sum, i) => sum + (i.amountPaid || 0), 0);

  return (
    <div>
      <PageHeader
        title="All payments"
        subtitle={`${total} enrollments across the platform · ${formatPrice(paidOnPage)} collected on this page`}
      />

      <div className="fade-up mb-6 flex items-center gap-3 rounded-xl border border-emerald-200 bg-emerald-50 dark:bg-emerald-500/10 px-4 py-3 text-sm text-emerald-900">
        <DollarSign className="size-5 text-emerald-600" />
        Payments below are server-verified (Stripe PaymentIntent succeeded before confirmation), with amounts and transaction ids.
      </div>

      {loading ? (
        <TableSkeleton rows={6} />
      ) : error ? (
        <ErrorState message={error} onRetry={load} />
      ) : items.length === 0 ? (
        <EmptyState title="No payments yet" message="Completed checkouts will appear here with their transaction details." />
      ) : (
        <>
          <div className="space-y-3">
            {items.map((e) => (
              <div key={e.id}>
                <EnrollmentRow
                  enrollment={e}
                  showStudent
                  action={
                    <span className="flex items-center gap-2">
                      {e.paymentStatus === "paid" && <InvoiceButton enrollment={e} />}
                      <span className="hidden text-xs text-slate-400 xl:inline">
                        {e.paymentIntentId ? <code className="rounded bg-slate-100 dark:bg-slate-800 px-1.5 py-0.5">{e.paymentIntentId}</code> : <StatusBadge status={e.status} />}
                      </span>
                    </span>
                  }
                />
              </div>
            ))}
          </div>
          <Pagination page={page} totalPages={totalPages} onChange={setPage} />
        </>
      )}
    </div>
  );
}
