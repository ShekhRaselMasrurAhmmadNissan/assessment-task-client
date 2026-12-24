import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, Compass, Home, Search } from "lucide-react";
import { CATEGORIES } from "@/lib/constants";
import { Button } from "@/components/ui/button";

export const metadata: Metadata = {
  title: "Page not found — LearnMate",
  description: "This page doesn't seem to be on the syllabus. Head back to the course catalog and find your next lesson.",
};

export default function NotFound() {
  return (
    <section className="relative overflow-hidden">
      <div className="pointer-events-none absolute -left-24 top-10 size-72 rounded-full bg-indigo-200/50 blur-3xl animate-drift dark:bg-indigo-500/10" />
      <div
        className="pointer-events-none absolute -right-24 top-32 size-72 rounded-full bg-sky-200/50 blur-3xl animate-drift dark:bg-sky-500/10"
        style={{ animationDelay: "-6s" }}
      />
      <div className="relative mx-auto flex max-w-3xl flex-col items-center px-4 py-20 text-center sm:px-6 sm:py-28">
        <div className="fade-up relative">
          <span
            aria-hidden="true"
            className="select-none text-[6.5rem] font-extrabold leading-none tracking-tight text-slate-200 dark:text-slate-800 sm:text-[9rem]"
          >
            404
          </span>
          <span className="absolute inset-0 flex items-center justify-center">
            <span className="flex size-16 rotate-3 items-center justify-center rounded-2xl bg-indigo-600 text-white shadow-lg transition-transform duration-300 hover:-rotate-3 hover:scale-105">
              <Compass className="size-8" />
            </span>
          </span>
        </div>

        <h1
          className="fade-up mt-8 text-3xl font-bold tracking-tight text-slate-950 dark:text-slate-50"
          style={{ animationDelay: "80ms" }}
        >
          Lost in the curriculum?
        </h1>
        <p
          className="fade-up mt-3 max-w-xl leading-relaxed text-slate-500 dark:text-slate-400"
          style={{ animationDelay: "160ms" }}
        >
          This page doesn&apos;t seem to be on the syllabus — it may have moved, been renamed, or never existed.
          Let&apos;s get you back on track to your next lesson.
        </p>

        <div className="fade-up mt-8 flex flex-wrap items-center justify-center gap-3" style={{ animationDelay: "240ms" }}>
          <Button asChild size="lg">
            <Link href="/courses">
              Browse courses <ArrowRight />
            </Link>
          </Button>
          <Button asChild size="lg" variant="outline">
            <Link href="/">
              <Home /> Back to home
            </Link>
          </Button>
        </div>

        <div className="fade-up mt-12" style={{ animationDelay: "320ms" }}>
          <p className="text-[11px] font-semibold uppercase tracking-widest text-slate-400 dark:text-slate-500">
            Popular right now
          </p>
          <div className="mt-3 flex flex-wrap items-center justify-center gap-2">
            {CATEGORIES.slice(0, 5).map((c) => (
              <Link
                key={c}
                href={`/courses?category=${encodeURIComponent(c)}`}
                className="rounded-full border border-slate-200 bg-white px-3.5 py-1.5 text-sm font-medium text-slate-600 shadow-sm transition-all duration-200 hover:-translate-y-0.5 hover:border-indigo-300 hover:text-indigo-700 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-300 dark:hover:border-indigo-500/40 dark:hover:text-indigo-300"
              >
                {c}
              </Link>
            ))}
          </div>
        </div>

        <p
          className="fade-up mt-8 inline-flex items-center gap-1.5 text-xs text-slate-400 dark:text-slate-500"
          style={{ animationDelay: "400ms" }}
        >
          <Search className="size-3.5" />
          Tip: use the search on the courses page to find what you&apos;re looking for.
        </p>
      </div>
    </section>
  );
}
