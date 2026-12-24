"use client";

import Link from "next/link";
import { BookOpen, CreditCard, DollarSign, Users } from "lucide-react";
import { useDashboardStats } from "@/lib/use-dashboard-stats";
import { BarChart } from "@/components/common/chart";
import { StatCard } from "@/components/common/stat-card";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { EnrollmentRow } from "@/components/enrollments/enrollment-row";
import { ErrorState, PageHeader, TableSkeleton } from "@/components/common/states";
import { formatPrice } from "@/lib/utils";

export default function AdminDashboardPage() {
  const { stats, loading, error, reload } = useDashboardStats();

  if (loading) return <><PageHeader title="Admin overview" /><TableSkeleton rows={4} /></>;
  if (error || !stats) return <ErrorState message={error || "No data"} onRetry={reload} />;

  return (
    <div>
      <PageHeader
        title="Admin overview"
        subtitle="Platform-wide activity across all users and payments"
        action={
          <Button asChild variant="outline">
            <Link href="/dashboard/admin/users">Manage users</Link>
          </Button>
        }
      />

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard label="Total users" value={stats.userCount || 0} icon={Users} hint={`${stats.studentCount || 0} students · ${stats.instructorCount || 0} instructors`} delay={0} />
        <StatCard label="Courses" value={stats.courseCount} icon={BookOpen} accent="bg-sky-100 text-sky-600 dark:bg-sky-500/15 dark:text-sky-400" delay={70} />
        <StatCard label="Revenue collected" value={formatPrice(stats.revenue)} icon={DollarSign} accent="bg-emerald-100 text-emerald-600 dark:bg-emerald-500/15 dark:text-emerald-400" hint={`${stats.paidCount} paid enrollments`} delay={140} />
        <StatCard label="Blocked users" value={stats.blockedCount || 0} icon={CreditCard} accent="bg-rose-100 text-rose-600 dark:text-rose-400 dark:bg-rose-500/15 dark:text-rose-400" delay={210} />
      </div>

      <div className="mt-6 grid gap-6 xl:grid-cols-[1.4fr_1fr]">
        <BarChart title="Enrollments per month" data={stats.monthly} />
        <Card className="transition-shadow hover:shadow-md">
          <CardHeader>
            <CardTitle className="text-base">Enrollment status</CardTitle>
          </CardHeader>
          <CardContent className="space-y-2.5">
            {Object.entries(stats.byStatus).map(([status, count]) => (
              <div key={status} className="flex items-center justify-between text-sm">
                <span className="text-slate-600 dark:text-slate-300">{status}</span>
                <span className="font-semibold text-slate-900 dark:text-slate-50">{count}</span>
              </div>
            ))}
            <Button asChild variant="outline" className="mt-3 w-full">
              <Link href="/dashboard/admin/payments">View all payments</Link>
            </Button>
          </CardContent>
        </Card>
      </div>

      <div className="mb-4 mt-8 flex items-center justify-between">
        <h2 className="text-lg font-bold text-slate-950 dark:text-slate-50">Recent payments</h2>
        <Button asChild variant="ghost" size="sm">
          <Link href="/dashboard/admin/payments">All payments</Link>
        </Button>
      </div>
      {(!stats.recentPayments || stats.recentPayments.length === 0) ? (
        <p className="rounded-xl border border-dashed border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-6 py-10 text-center text-sm text-slate-500 dark:text-slate-400">
          No payments recorded yet.
        </p>
      ) : (
        <div className="space-y-3">
          {stats.recentPayments.map((e) => (
            <EnrollmentRow key={e.id} enrollment={e} showStudent />
          ))}
        </div>
      )}
    </div>
  );
}
