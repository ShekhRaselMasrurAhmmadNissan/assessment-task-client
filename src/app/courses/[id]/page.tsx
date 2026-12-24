"use client";

import { use, useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowLeft, CheckCircle2, Clock, Lock, PlayCircle, Star, Users } from "lucide-react";
import { api } from "@/lib/api";
import { useAuth } from "@/lib/auth-context";
import type { Course, Enrollment } from "@/lib/types";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { CourseDetailsSkeleton, ErrorState, Spinner } from "@/components/common/states";
import { StatusBadge } from "@/components/enrollments/enrollment-row";
import { formatPrice } from "@/lib/utils";
import { toast } from "sonner";

export default function CourseDetailsPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);
  const { user } = useAuth();
  const router = useRouter();
  const [course, setCourse] = useState<Course | null>(null);
  const [myEnrollment, setMyEnrollment] = useState<Enrollment | null>(null);
  const [enrollChecking, setEnrollChecking] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const [actionError, setActionError] = useState("");

  useEffect(() => {
    (async () => {
      try {
        const { item } = await api.courses.get(id);
        setCourse(item);
      } catch (err) {
        setError(err instanceof Error ? err.message : "Could not load this course");
      } finally {
        setLoading(false);
      }
    })();
  }, [id]);

  useEffect(() => {
    if (!user || user.role !== "student") return;
    setEnrollChecking(true);
    api.enrollments
      .list({ courseId: id })
      .then((r) => setMyEnrollment(r.items[0] || null))
      .catch(() => setMyEnrollment(null))
      .finally(() => setEnrollChecking(false));
  }, [user, id]);

  const seatsLeft = course ? Math.max(course.capacity - course.enrolledCount, 0) : 0;
  const soldOut = course ? seatsLeft <= 0 : false;
  const isOwner = Boolean(user && course && (user.id === course.instructor.id || user.role === "admin"));

  const handleEnroll = async () => {
    setActionError("");
    if (!user) {
      router.push(`/signin?redirect=${encodeURIComponent(`/courses/${id}`)}`);
      return;
    }
    if (user.role !== "student") return;
    setBusy(true);
    try {
      const { item } = await api.enrollments.create(id);
      if (item.paymentStatus === "paid") {
        toast.success("You're enrolled!", { description: item.course.title });
        router.push("/dashboard/student/enrollments");
      } else {
        router.push(`/checkout?enrollmentId=${item.id}`);
      }
    } catch (err) {
      setActionError(err instanceof Error ? err.message : "Enrollment failed");
    } finally {
      setBusy(false);
    }
  };

  if (loading) {
    return <CourseDetailsSkeleton />;
  }
  if (error || !course) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-16">
        <ErrorState message={error || "Course not found"} onRetry={() => window.location.reload()} />
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 pb-16 sm:px-6 lg:px-8">
      <Link href="/courses" className="inline-flex items-center gap-1.5 text-sm font-medium text-slate-500 dark:text-slate-400 transition-colors hover:text-indigo-600 dark:hover:text-indigo-400">
        <ArrowLeft className="size-4" /> Back to courses
      </Link>

      <div className="mt-6 grid gap-8 lg:grid-cols-[1fr_360px]">
        <div className="fade-up min-w-0">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={course.image} alt={course.title} className="h-64 w-full rounded-2xl object-cover shadow-sm sm:h-80" />
          <div className="mt-6 flex flex-wrap items-center gap-2">
            <Badge className="border-indigo-100 bg-indigo-50 text-indigo-700 dark:text-indigo-300 dark:border-indigo-500/30 dark:bg-indigo-500/15 dark:text-indigo-300">{course.category}</Badge>
            <Badge>{course.level}</Badge>
            {!course.isPublished && <Badge className="border-0 bg-amber-100 text-amber-800 dark:bg-amber-500/15 dark:text-amber-300">Draft / unpublished</Badge>}
          </div>
          <h1 className="mt-3 text-3xl font-bold tracking-tight text-slate-950 dark:text-slate-50">{course.title}</h1>
          <p className="mt-3 leading-relaxed text-slate-600 dark:text-slate-300">{course.description}</p>

          <div className="mt-5 flex flex-wrap gap-x-6 gap-y-2 text-sm text-slate-500 dark:text-slate-400">
            <span className="inline-flex items-center gap-1.5"><Star className="size-4 fill-amber-400 text-amber-400" /> {course.rating ? course.rating.toFixed(1) : "Not rated yet"}</span>
            <span className="inline-flex items-center gap-1.5"><Users className="size-4" /> {course.enrolledCount} students</span>
            <span className="inline-flex items-center gap-1.5"><Clock className="size-4" /> {course.durationHours} hours</span>
            <span className="inline-flex items-center gap-1.5"><PlayCircle className="size-4" /> {course.lessons} lessons</span>
          </div>

          <h2 className="mt-10 text-xl font-bold text-slate-950 dark:text-slate-50">What you will learn</h2>
          {(!course.curriculum || course.curriculum.length === 0) ? (
            <p className="mt-3 text-sm text-slate-500 dark:text-slate-400">The instructor has not added a curriculum outline yet.</p>
          ) : (
            <ol className="mt-4 space-y-2.5">
              {course.curriculum.map((topic, i) => (
                <li key={i} className="flex items-start gap-3 rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 px-4 py-3 text-sm transition-shadow hover:shadow-sm">
                  <span className="flex size-6 shrink-0 items-center justify-center rounded-full bg-indigo-50 text-xs font-bold text-indigo-600 dark:text-indigo-400 dark:bg-indigo-500/15 dark:text-indigo-300">{i + 1}</span>
                  <span className="text-slate-700 dark:text-slate-200">{topic}</span>
                </li>
              ))}
            </ol>
          )}
        </div>

        {/* Buy box */}
        <aside className="fade-up lg:sticky lg:top-24 lg:self-start" style={{ animationDelay: "120ms" }}>
          <Card className="overflow-hidden shadow-md">
            <CardContent className="p-6">
              <p className="text-3xl font-extrabold text-slate-950 dark:text-slate-50">{formatPrice(course.price)}</p>
              <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
                {soldOut ? <span className="font-medium text-rose-600 dark:text-rose-400">Course is full</span> : `${seatsLeft} of ${course.capacity} seats left`}
              </p>

              {actionError && <div className="mt-4 rounded-lg bg-rose-50 dark:bg-rose-500/10 px-3 py-2 text-sm font-medium text-rose-700 dark:text-rose-300">{actionError}</div>}

              <div className="mt-5">
                {isOwner ? (
                  <div className="space-y-2">
                    <p className="rounded-lg bg-indigo-50 px-3 py-2.5 text-sm text-indigo-800 dark:text-indigo-300 dark:bg-indigo-500/15 dark:text-indigo-300">
                      {user?.role === "admin" ? "You are viewing this as admin." : "This is your course."}
                    </p>
                    <Button asChild variant="outline" className="w-full">
                      <Link href="/dashboard/instructor/students">See enrolled students</Link>
                    </Button>
                  </div>
                ) : myEnrollment && myEnrollment.status !== "Cancelled" ? (
                  <div className="space-y-3">
                    <div className="flex items-center gap-2 rounded-lg bg-emerald-50 dark:bg-emerald-500/10 px-3 py-2.5 text-sm font-medium text-emerald-800 dark:text-emerald-300">
                      <CheckCircle2 className="size-4" /> Enrollment: <StatusBadge status={myEnrollment.status} />
                    </div>
                    {myEnrollment.paymentStatus === "pending" ? (
                      <Button className="w-full" onClick={() => router.push(`/checkout?enrollmentId=${myEnrollment.id}`)}>
                        Continue to payment
                      </Button>
                    ) : (
                      <Button asChild variant="outline" className="w-full">
                        <Link href="/dashboard/student/enrollments">Go to my courses</Link>
                      </Button>
                    )}
                  </div>
                ) : user?.role === "instructor" ? (
                  <p className="rounded-lg bg-slate-50 dark:bg-slate-900 px-3 py-2.5 text-sm text-slate-600 dark:text-slate-300">
                    You are signed in as an instructor. Students enroll from here — switch to a student account to buy.
                  </p>
                ) : (
                  <Button className="w-full" size="lg" disabled={busy || soldOut || enrollChecking} onClick={handleEnroll}>
                    {(busy || enrollChecking) && <Spinner />}
                    {enrollChecking && !busy
                      ? "Checking enrollment…"
                      : soldOut
                        ? "Course full"
                        : course.price > 0
                          ? "Enroll & pay"
                          : "Enroll for free"}
                  </Button>
                )}
              </div>

              <ul className="mt-5 space-y-2 border-t border-slate-100 dark:border-slate-800 pt-4 text-sm text-slate-500 dark:text-slate-400">
                <li className="flex items-center gap-2"><CheckCircle2 className="size-4 text-emerald-500" /> Full lifetime access</li>
                <li className="flex items-center gap-2"><CheckCircle2 className="size-4 text-emerald-500" /> Watch on any device</li>
                <li className="flex items-center gap-2"><Lock className="size-4 text-slate-400" /> Secure payment & instant confirmation</li>
              </ul>
            </CardContent>
          </Card>

          <Card className="mt-4 shadow-sm">
            <CardContent className="flex items-center gap-3 p-5">
              <span className="flex size-11 items-center justify-center rounded-full bg-indigo-600 font-bold text-white">
                {(course.instructor.name || "I").charAt(0).toUpperCase()}
              </span>
              <div className="min-w-0">
                <p className="truncate text-sm font-semibold text-slate-900 dark:text-slate-50">{course.instructor.name || "Instructor"}</p>
                <p className="text-xs text-slate-500 dark:text-slate-400">Course instructor</p>
              </div>
            </CardContent>
          </Card>
        </aside>
      </div>
    </div>
  );
}
