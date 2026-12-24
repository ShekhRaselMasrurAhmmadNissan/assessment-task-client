"use client";

import { useEffect } from "react";
import { BookOpen } from "lucide-react";
import "./globals.css";
import { ErrorFallback, errorDetails } from "@/components/common/error-fallback";

// Last-resort boundary: replaces the root layout when the layout itself
// fails, so it must render its own <html>/<body> and theme.
export default function GlobalError({
  error,
  retry,
  reset,
}: {
  error: unknown;
  retry: () => void;
  reset?: () => void;
}) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  const { message, digest } = errorDetails(error);

  return (
    <html lang="en" suppressHydrationWarning>
      <body className="flex min-h-screen flex-col bg-slate-50 font-sans text-slate-900 antialiased dark:bg-slate-950 dark:text-slate-100">
        <title>Something went wrong — LearnMate</title>
        <script
          dangerouslySetInnerHTML={{
            __html:
              "try{var t=localStorage.getItem('theme');if(t==='dark'||((!t||t==='system')&&window.matchMedia('(prefers-color-scheme: dark)').matches)){document.documentElement.classList.add('dark')}}catch(e){}",
          }}
        />
        <header className="border-b border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-900">
          <div className="mx-auto flex h-16 max-w-7xl items-center px-4 sm:px-6 lg:px-8">
            <a href="/" className="flex items-center gap-2 font-bold text-slate-950 dark:text-slate-50">
              <span className="flex size-9 items-center justify-center rounded-lg bg-indigo-600 text-white">
                <BookOpen className="size-5" />
              </span>
              Learn<span className="text-indigo-600 dark:text-indigo-400">Mate</span>
            </a>
          </div>
        </header>
        <main className="flex flex-1 items-center justify-center px-4 py-16 sm:px-6">
          <ErrorFallback title="LearnMate hit a snag" message={message} digest={digest} onRetry={retry ?? reset} />
        </main>
      </body>
    </html>
  );
}
