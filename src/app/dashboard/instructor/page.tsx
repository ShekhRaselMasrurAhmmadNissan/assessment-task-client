"use client";

import Link from "next/link";
import { BookOpen, DollarSign, PlusCircle, UsersRound } from "lucide-react";
import { useDashboardStats } from "@/lib/use-dashboard-stats";
import { BarChart } from "@/components/common/chart";
import { StatCard } from "@/components/common/stat-card";
import { Button } from "@/components/ui/button";
import { EnrollmentRow } from "@/components/enrollments/enrollment-row";
import { ErrorState, PageHeader, TableSkeleton } from "@/components/common/states";
import { formatPrice } from "@/lib/utils";

export default function InstructorDashboardPage() {
  const { stats, loading, error, reload } = useDashboardStats();

  if (loading) return <><PageHeader title="Instructor overview" /><TableSkeleton rows={4} /></>;
  if (error || !stats) return <ErrorState message={error || "No data"} onRetry={reload} />;

  return (
    <div>
      <PageHeader
        title="Instructor overview"
        subtitle="Your courses, students and earnings"
        action={
          <Button asChild>
            <Link href="/dashboard/instructor/courses/new"><PlusCircle /> Add course</Link>
          </Button>
        }
      />

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard label="My courses" value={stats.courseCount} icon={BookOpen} delay={0} />
        <StatCard label="Total students" value={stats.enrollmentCount} icon={UsersRound} accent="bg-sky-100 text-sky-600 dark:bg-sky-500/15 dark:text-sky-400" hint="All enrollments" delay={70} />
        <StatCard label="Revenue" value={formatPrice(stats.revenue)} icon={DollarSign} accent="bg-emerald-100 text-emerald-600 dark:bg-emerald-500/15 dark:text-emerald-400" hint={`${stats.paidCount} paid enrollments`} delay={140} />
        <StatCard label="Awaiting approval" value={stats.byStatus.Paid || 0} icon={UsersRound} accent="bg-amber-100 text-amber-600 dark:bg-amber-500/15 dark:text-amber-400" hint="Paid, not yet approved" delay={210} />
      </div>

      <div className="mt-6">
        <BarChart title="Enrollments in your courses" data={stats.monthly} />
      </div>

      <div className="mb-4 mt-8 flex items-center justify-between">
        <h2 className="text-lg font-bold text-slate-950 dark:text-slate-50">Latest student activity</h2>
        <Button asChild variant="ghost" size="sm">
          <Link href="/dashboard/instructor/students">View all students</Link>
        </Button>
      </div>
      {stats.recent.length === 0 ? (
        <p className="rounded-xl border border-dashed border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-6 py-10 text-center text-sm text-slate-500 dark:text-slate-400">
          No enrollments yet — publish a course and share its link with students.
        </p>
      ) : (
        <div className="space-y-3">
          {stats.recent.map((e) => (
            <EnrollmentRow key={e.id} enrollment={e} showStudent />
          ))}
        </div>
      )}
    </div>
  );
}
