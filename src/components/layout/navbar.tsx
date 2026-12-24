"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { BookOpen, LayoutDashboard, LogOut, Menu, X } from "lucide-react";
import { useAuth, roleHome } from "@/lib/auth-context";
import { Button } from "@/components/ui/button";
import { ThemeToggle } from "@/components/layout/theme-toggle";
import { Skeleton } from "@/components/ui/badge";
import { cn } from "@/lib/utils";

const LINKS = [
  { href: "/", label: "Home" },
  { href: "/courses", label: "Courses" },
];

export function Navbar() {
  const { user, logout, loading: authLoading } = useAuth();
  const pathname = usePathname();
  const router = useRouter();
  const [open, setOpen] = useState(false);

  const linkCls = (href: string) =>
    cn(
      "relative px-1 py-2 text-sm font-medium transition-colors after:absolute after:inset-x-1 after:-bottom-0.5 after:h-0.5 after:origin-left after:scale-x-0 after:rounded-full after:bg-indigo-600 after:transition-transform after:duration-300 hover:text-indigo-700 dark:hover:text-indigo-300 hover:after:scale-x-100",
      pathname === href ? "text-indigo-700 dark:text-indigo-300 after:scale-x-100" : "text-slate-600 dark:text-slate-300"
    );

  return (
    <header className="sticky top-0 z-40 border-b border-slate-200/80 dark:border-slate-800/80 bg-white/85 dark:bg-slate-900/85 backdrop-blur-md">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">
        <Link href="/" className="flex items-center gap-2 font-bold text-slate-950 dark:text-slate-50">
          <span className="flex size-9 items-center justify-center rounded-lg bg-indigo-600 text-white shadow-sm">
            <BookOpen className="size-5" />
          </span>
          Learn<span className="text-indigo-600 dark:text-indigo-400">Mate</span>
        </Link>

        <nav className="hidden items-center gap-6 md:flex">
          {LINKS.map((l) => (
            <Link key={l.href} href={l.href} className={linkCls(l.href)}>
              {l.label}
            </Link>
          ))}
        </nav>

        <div className="hidden items-center gap-2 md:flex">
          {authLoading && !user ? (
            <Skeleton className="h-9 w-48 rounded-full" aria-hidden="true" />
          ) : user ? (
            <>
              <span className="hidden text-sm text-slate-600 dark:text-slate-300 lg:inline">
                Hi, <span className="font-semibold text-slate-900 dark:text-slate-50">{user.name.split(" ")[0]}</span>
                <span className="ml-2 rounded-full bg-indigo-50 px-2 py-0.5 text-xs font-semibold capitalize text-indigo-700 dark:text-indigo-300 dark:bg-indigo-500/15 dark:text-indigo-300">
                  {user.role}
                </span>
              </span>
              <Button asChild size="sm">
                <Link href={roleHome(user.role)}>
                  <LayoutDashboard /> Dashboard
                </Link>
              </Button>
              <Button
                variant="ghost"
                size="sm"
                onClick={() => {
                  logout();
                  router.push("/signin");
                }}
              >
                <LogOut /> Logout
              </Button>
            </>
          ) : (
            <>
              <Button asChild variant="ghost" size="sm">
                <Link href="/signin">Sign in</Link>
              </Button>
              <Button asChild size="sm">
                <Link href="/signup">Get started</Link>
              </Button>
            </>
          )}
        </div>

        <ThemeToggle />

        <button className="rounded-md p-2 hover:bg-slate-100 dark:hover:bg-slate-800 md:hidden" onClick={() => setOpen((v) => !v)} aria-label="Toggle menu">
          {open ? <X className="size-5" /> : <Menu className="size-5" />}
        </button>
      </div>

      {open && (
        <div className="fade-up border-t border-slate-100 dark:border-slate-800 bg-white dark:bg-slate-900 px-4 py-3 md:hidden" style={{ animationDuration: "0.25s" }}>
          <nav className="flex flex-col gap-1">
            {LINKS.map((l) => (
              <Link key={l.href} href={l.href} onClick={() => setOpen(false)} className="rounded-md px-3 py-2 text-sm font-medium hover:bg-slate-50 dark:hover:bg-slate-800">
                {l.label}
              </Link>
            ))}
            {user ? (
              <>
                <Link href={roleHome(user.role)} onClick={() => setOpen(false)} className="rounded-md px-3 py-2 text-sm font-medium hover:bg-slate-50 dark:hover:bg-slate-800">
                  Dashboard ({user.role})
                </Link>
                <button
                  className="rounded-md px-3 py-2 text-left text-sm font-medium text-rose-600 dark:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-500/10"
                  onClick={() => {
                    logout();
                    setOpen(false);
                    router.push("/signin");
                  }}
                >
                  Logout
                </button>
              </>
            ) : (
              <>
                <Link href="/signin" onClick={() => setOpen(false)} className="rounded-md px-3 py-2 text-sm font-medium hover:bg-slate-50 dark:hover:bg-slate-800">
                  Sign in
                </Link>
                <Link href="/signup" onClick={() => setOpen(false)} className="rounded-md px-3 py-2 text-sm font-medium hover:bg-slate-50 dark:hover:bg-slate-800">
                  Sign up
                </Link>
              </>
            )}
          </nav>
        </div>
      )}
    </header>
  );
}
