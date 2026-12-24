"use client";

import Link from "next/link";
import { Home, RotateCcw, TriangleAlert } from "lucide-react";
import { Button } from "@/components/ui/button";

export function ErrorFallback({
  title = "This page failed to load",
  message,
  digest,
  onRetry,
}: {
  title?: string;
  message?: string;
  digest?: string;
  onRetry?: () => void;
}) {
  return (
    <div className="fade-up mx-auto flex w-full max-w-lg flex-col items-center rounded-2xl border border-slate-200 bg-white px-6 py-12 text-center shadow-sm dark:border-slate-800 dark:bg-slate-900 sm:px-10">
      <span className="flex size-14 items-center justify-center rounded-full bg-rose-100 text-rose-600 dark:bg-rose-500/15 dark:text-rose-400">
        <TriangleAlert className="size-7" />
      </span>
      <p className="mt-5 text-[11px] font-semibold uppercase tracking-widest text-rose-500 dark:text-rose-400">
        Something went wrong
      </p>
      <h1 className="mt-2 text-2xl font-bold tracking-tight text-slate-950 dark:text-slate-50">{title}</h1>
      <p className="mt-3 max-w-md text-sm leading-relaxed text-slate-500 dark:text-slate-400">
        Even the best courses have a chapter that doesn&apos;t load. Try again — and if it keeps happening, head back
        home and we&apos;ll take it from there.
      </p>

      {message && (
        <p className="mt-5 w-full break-words rounded-lg bg-slate-50 px-3 py-2 font-mono text-xs leading-relaxed text-slate-500 dark:bg-slate-800/60 dark:text-slate-400">
          {message}
          {digest && (
            <>
              {" · Error ID: "}
              <span className="select-all">{digest}</span>
            </>
          )}
        </p>
      )}

      <div className="mt-7 flex flex-wrap items-center justify-center gap-3">
        {onRetry && (
          <Button onClick={onRetry}>
            <RotateCcw /> Try again
          </Button>
        )}
        <Button asChild variant="outline">
          <Link href="/">
            <Home /> Go home
          </Link>
        </Button>
      </div>
    </div>
  );
}

export function errorDetails(error: unknown): { message?: string; digest?: string } {
  const message = error instanceof Error ? error.message : undefined;
  const digest = (error as { digest?: string } | null)?.digest;
  return { message, digest };
}
