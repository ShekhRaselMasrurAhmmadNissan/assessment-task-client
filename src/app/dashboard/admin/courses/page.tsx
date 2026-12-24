"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Pencil, Trash2 } from "lucide-react";
import { api } from "@/lib/api";
import type { Course } from "@/lib/types";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { CourseGridSkeleton, EmptyState, ErrorState, PageHeader, Spinner } from "@/components/common/states";
import { formatPrice } from "@/lib/utils";
import { toast } from "sonner";
import { ConfirmDialog } from "@/components/common/confirm-dialog";

export default function AdminCoursesPage() {
  const [courses, setCourses] = useState<Course[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [deleteTarget, setDeleteTarget] = useState<Course | null>(null);
  const [busyId, setBusyId] = useState("");

  const load = async () => {
    setLoading(true);
    setError("");
    try {
      const res = await api.courses.list({ scope: "mine", limit: 50 });
      setCourses(res.items);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not load courses");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, []);

  const remove = async () => {
    if (!deleteTarget) return;
    const target = deleteTarget;
    setDeleteTarget(null);
    setBusyId(target.id);
    try {
      await api.courses.remove(target.id);
      toast.success("Course deleted");
      await load();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Could not delete course");
    } finally {
      setBusyId("");
    }
  };

  return (
    <div>
      <PageHeader title="All courses" subtitle="Every course on the platform (admins can edit or remove any of them)" />
      {loading ? (
        <CourseGridSkeleton count={3} />
      ) : error ? (
        <ErrorState message={error} onRetry={load} />
      ) : courses.length === 0 ? (
        <EmptyState title="No courses yet" message="The catalog is empty. Instructors publish courses from their dashboard." />
      ) : (
        <div className="space-y-3">
          {courses.map((c) => (
            <div key={c.id} className="flex flex-col gap-3 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 transition-shadow hover:shadow-sm sm:flex-row sm:items-center">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={c.image} alt="" className="h-16 w-full shrink-0 rounded-lg object-cover sm:w-28" />
              <div className="min-w-0 flex-1">
                <Link href={`/courses/${c.id}`} className="font-medium text-slate-900 dark:text-slate-50 hover:text-indigo-700 dark:hover:text-indigo-300">{c.title}</Link>
                <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
                  Instructor: {c.instructor.name} · {c.enrolledCount} students · {formatPrice(c.price)}
                </p>
              </div>
              <Badge className={c.isPublished ? "border-0 bg-emerald-100 text-emerald-800 dark:text-emerald-300 dark:bg-emerald-500/15 dark:text-emerald-300" : "border-0 bg-amber-100 text-amber-800 dark:bg-amber-500/15 dark:text-amber-300"}>
                {c.isPublished ? "Published" : "Draft"}
              </Badge>
              <div className="flex gap-2">
                <Button asChild size="sm" variant="outline">
                  <Link href={`/dashboard/instructor/courses/${c.id}/edit`}><Pencil /> Edit</Link>
                </Button>
                <Button size="sm" variant="outline" className="text-rose-600 dark:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-500/10 hover:text-rose-700 dark:hover:text-rose-300 dark:hover:bg-rose-500/10" disabled={busyId === c.id} onClick={() => setDeleteTarget(c)}>
                  {busyId === c.id ? <Spinner /> : <Trash2 />} Delete
                </Button>
              </div>
            </div>
          ))}
        </div>
      )}

      <ConfirmDialog
        open={!!deleteTarget}
        onOpenChange={(o) => !o && setDeleteTarget(null)}
        title={deleteTarget ? `Delete “${deleteTarget.title}”?` : "Delete course"}
        description="All its enrollments will also be removed. This cannot be undone."
        confirmLabel="Delete course"
        destructive
        onConfirm={remove}
      />
    </div>
  );
}
