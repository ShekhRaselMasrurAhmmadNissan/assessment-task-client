"use client";

import Link from "next/link";
import { BadgeCheck, BookOpen, Clock3, GraduationCap } from "lucide-react";
import { useDashboardStats } from "@/lib/use-dashboard-stats";
import { BarChart } from "@/components/common/chart";
import { StatCard } from "@/components/common/stat-card";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { EnrollmentRow } from "@/components/enrollments/enrollment-row";
import { ErrorState, PageHeader, TableSkeleton } from "@/components/common/states";

export default function StudentDashboardPage() {
  const { stats, loading, error, reload } = useDashboardStats();

  if (loading) return <><PageHeader title="My overview" /><TableSkeleton rows={4} /></>;
  if (error || !stats) return <ErrorState message={error || "No data"} onRetry={reload} />;

  return (
    <div>
      <PageHeader
        title="My overview"
        subtitle="Your learning at a glance"
        action={
          <Button asChild>
            <Link href="/courses">Browse courses</Link>
          </Button>
        }
      />

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard label="Enrolled courses" value={stats.enrollmentCount} icon={BookOpen} delay={0} />
        <StatCard label="Paid enrollments" value={stats.paidCount} icon={BadgeCheck} accent="bg-emerald-100 text-emerald-600 dark:bg-emerald-500/15 dark:text-emerald-400" hint="Payment confirmed" delay={70} />
        <StatCard label="In progress / approved" value={(stats.byStatus.Paid || 0) + (stats.byStatus.Approved || 0)} icon={Clock3} accent="bg-sky-100 text-sky-600 dark:bg-sky-500/15 dark:text-sky-400" delay={140} />
        <StatCard label="Completed" value={stats.byStatus.Completed || 0} icon={GraduationCap} accent="bg-violet-100 text-violet-600 dark:bg-violet-500/15 dark:text-violet-400" delay={210} />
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
              <Link href="/dashboard/student/enrollments">See all my enrollments</Link>
            </Button>
          </CardContent>
        </Card>
      </div>

      <h2 className="mb-4 mt-8 text-lg font-bold text-slate-950 dark:text-slate-50">Recent enrollments</h2>
      {stats.recent.length === 0 ? (
        <p className="rounded-xl border border-dashed border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-6 py-10 text-center text-sm text-slate-500 dark:text-slate-400">
          You have not enrolled in any course yet.{" "}
          <Link href="/courses" className="font-semibold text-indigo-600 dark:text-indigo-400 hover:underline">Browse courses</Link>
        </p>
      ) : (
        <div className="space-y-3">
          {stats.recent.map((e) => (
            <EnrollmentRow key={e.id} enrollment={e} />
          ))}
        </div>
      )}
    </div>
  );
}
