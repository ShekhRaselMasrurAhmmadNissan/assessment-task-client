import Link from "next/link";
import { BookOpen } from "lucide-react";

export function Footer() {
  return (
    <footer className="border-t border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900">
      <div className="mx-auto grid max-w-7xl gap-8 px-4 py-10 sm:grid-cols-3 sm:px-6 lg:px-8">
        <div>
          <p className="flex items-center gap-2 font-bold text-slate-950 dark:text-slate-50">
            <span className="flex size-8 items-center justify-center rounded-lg bg-indigo-600 text-white">
              <BookOpen className="size-4" />
            </span>
            LearnMate
          </p>
          <p className="mt-3 max-w-xs text-sm text-slate-500 dark:text-slate-400">
            Practical courses in web development, backend, design and more — taught by working instructors.
          </p>
        </div>
        <div>
          <h4 className="text-sm font-semibold text-slate-900 dark:text-slate-50">Explore</h4>
          <ul className="mt-3 space-y-2 text-sm text-slate-500 dark:text-slate-400">
            <li><Link className="transition-colors hover:text-indigo-600 dark:hover:text-indigo-400" href="/courses">All courses</Link></li>
            <li><Link className="transition-colors hover:text-indigo-600 dark:hover:text-indigo-400" href="/signup">Become a student</Link></li>
            <li><Link className="transition-colors hover:text-indigo-600 dark:hover:text-indigo-400" href="/signup">Teach with us</Link></li>
          </ul>
        </div>
        <div>
          <h4 className="text-sm font-semibold text-slate-900 dark:text-slate-50">Account</h4>
          <ul className="mt-3 space-y-2 text-sm text-slate-500 dark:text-slate-400">
            <li><Link className="transition-colors hover:text-indigo-600 dark:hover:text-indigo-400" href="/signin">Sign in</Link></li>
            <li><Link className="transition-colors hover:text-indigo-600 dark:hover:text-indigo-400" href="/dashboard">My dashboard</Link></li>
          </ul>
        </div>
      </div>
      <div className="border-t border-slate-100 dark:border-slate-800 py-4 text-center text-xs text-slate-400">
        © {new Date().getFullYear()} LearnMate · Built with Next.js, Express, MongoDB & Stripe
      </div>
    </footer>
  );
}
