"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { ArrowRight, Award, BookOpen, CheckCircle2, PlayCircle, ShieldCheck, Sparkles, Users } from "lucide-react";
import { api } from "@/lib/api";
import type { Course } from "@/lib/types";
import { CourseCard } from "@/components/courses/course-card";
import { CourseGridSkeleton, ErrorState } from "@/components/common/states";
import { Button } from "@/components/ui/button";

const PERKS = [
  { icon: PlayCircle, title: "Learn at your pace", text: "Structured lessons with clear curriculum outlines before you enroll." },
  { icon: ShieldCheck, title: "Secure checkout", text: "Payments are verified on the server with Stripe before enrollment activates." },
  { icon: Award, title: "Instructor-led", text: "Courses are reviewed and managed by instructors who track every student." },
];

export default function HomePage() {
  const [courses, setCourses] = useState<Course[]>([]);
  const [summary, setSummary] = useState({ courses: 0, instructors: 0, students: 0, enrollments: 0 });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const load = async () => {
    setLoading(true);
    setError("");
    try {
      const [list, stats] = await Promise.all([
        api.courses.list({ sort: "rating", limit: 6 }),
        api.stats.publicSummary().catch(() => null),
      ]);
      setCourses(list.items);
      if (stats) setSummary(stats.item);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not load courses. Is the API running?");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, []);

  return (
    <div>
      {/* Hero */}
      <section className="relative overflow-hidden">
        <div className="pointer-events-none absolute -left-24 -top-24 size-72 rounded-full bg-indigo-200/50 blur-3xl animate-drift dark:bg-indigo-500/10" />
        <div className="pointer-events-none absolute -right-24 top-10 size-72 rounded-full bg-sky-200/50 blur-3xl animate-drift dark:bg-sky-500/10" style={{ animationDelay: "-6s" }} />
        <div className="relative mx-auto max-w-7xl px-4 pb-16 pt-16 sm:px-6 sm:pt-24 lg:px-8">
          <div className="max-w-2xl">
            <p className="fade-up inline-flex items-center gap-1.5 rounded-full bg-indigo-50 px-3 py-1 text-xs font-semibold text-indigo-700 dark:text-indigo-300 ring-1 ring-indigo-100 dark:bg-indigo-500/15 dark:text-indigo-300 dark:ring-indigo-500/30">
              <Sparkles className="size-3.5" /> New courses added every month
            </p>
            <h1 className="fade-up mt-5 text-4xl font-extrabold leading-tight tracking-tight text-slate-950 dark:text-slate-50 sm:text-5xl" style={{ animationDelay: "80ms" }}>
              Learn skills that <span className="text-indigo-600 dark:text-indigo-400">actually ship</span>
            </h1>
            <p className="fade-up mt-4 text-lg text-slate-600 dark:text-slate-300" style={{ animationDelay: "160ms" }}>
              Browse practical courses, enroll in seconds, and track your progress from a personal dashboard —
              while instructors see their students and admins keep everything running.
            </p>
            <div className="fade-up mt-8 flex flex-wrap gap-3" style={{ animationDelay: "240ms" }}>
              <Button asChild size="lg">
                <Link href="/courses">Browse courses <ArrowRight /></Link>
              </Button>
              <Button asChild size="lg" variant="outline">
                <Link href="/signup">Create free account</Link>
              </Button>
            </div>
            <ul className="fade-up mt-6 flex flex-wrap gap-x-5 gap-y-1 text-sm text-slate-500 dark:text-slate-400" style={{ animationDelay: "320ms" }}>
              {["No credit card for free courses", "Instant access after payment", "Cancel anytime"].map((t) => (
                <li key={t} className="inline-flex items-center gap-1.5">
                  <CheckCircle2 className="size-4 text-emerald-500" /> {t}
                </li>
              ))}
            </ul>
          </div>

          <div className="fade-up mt-12 grid grid-cols-2 gap-4 sm:grid-cols-4" style={{ animationDelay: "380ms" }}>
            {[
              { icon: BookOpen, value: summary.courses, label: "Courses" },
              { icon: Users, value: summary.students, label: "Students" },
              { icon: Award, value: summary.instructors, label: "Instructors" },
              { icon: CheckCircle2, value: summary.enrollments, label: "Enrollments" },
            ].map((s) => (
              <div key={s.label} className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white/80 dark:bg-slate-900/80 p-4 shadow-sm backdrop-blur transition-transform duration-300 hover:-translate-y-0.5">
                <s.icon className="size-5 text-indigo-600 dark:text-indigo-400" />
                <p className="mt-2 text-2xl font-bold text-slate-950 dark:text-slate-50">{s.value}</p>
                <p className="text-xs font-medium uppercase tracking-wide text-slate-400">{s.label}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Featured courses */}
      <section className="mx-auto max-w-7xl px-4 pb-20 sm:px-6 lg:px-8">
        <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
          <div>
            <h2 className="text-2xl font-bold tracking-tight text-slate-950 dark:text-slate-50">Featured courses</h2>
            <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">Top-rated picks from our instructors</p>
          </div>
          <Button asChild variant="ghost">
            <Link href="/courses">View all courses <ArrowRight /></Link>
          </Button>
        </div>

        {loading ? (
          <CourseGridSkeleton />
        ) : error ? (
          <ErrorState message={error} onRetry={load} />
        ) : courses.length === 0 ? (
          <p className="rounded-xl border border-dashed border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-6 py-14 text-center text-sm text-slate-500 dark:text-slate-400">
            No courses yet. Run the backend seed script, or sign up as an instructor to add the first one.
          </p>
        ) : (
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {courses.map((c, i) => (
              <CourseCard key={c.id} course={c} delay={i * 70} />
            ))}
          </div>
        )}
      </section>

      {/* How it works */}
      <section className="border-t border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900">
        <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
          <h2 className="text-center text-2xl font-bold tracking-tight text-slate-950 dark:text-slate-50">How LearnMate works</h2>
          <div className="mt-10 grid gap-6 md:grid-cols-3">
            {PERKS.map((p, i) => (
              <div key={p.title} className="fade-up rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/60 dark:bg-slate-900/60 p-6 transition-all duration-300 hover:-translate-y-1 hover:bg-white dark:hover:bg-slate-800 hover:shadow-md" style={{ animationDelay: `${i * 90}ms` }}>
                <span className="flex size-11 items-center justify-center rounded-lg bg-indigo-100 text-indigo-600 dark:text-indigo-400">
                  <p.icon className="size-5" />
                </span>
                <h3 className="mt-4 font-semibold text-slate-900 dark:text-slate-50">{p.title}</h3>
                <p className="mt-1.5 text-sm leading-relaxed text-slate-500 dark:text-slate-400">{p.text}</p>
              </div>
            ))}
          </div>
          <div className="mt-12 text-center">
            <Button asChild size="lg">
              <Link href="/courses">Start learning <ArrowRight /></Link>
            </Button>
          </div>
        </div>
      </section>
    </div>
  );
}
