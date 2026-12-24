"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  BookOpen,
  CreditCard,
  GraduationCap,
  LayoutDashboard,
  Menu,
  PlusCircle,
  ShieldCheck,
  Users,
  UsersRound,
  X,
  type LucideIcon,
} from "lucide-react";
import { useAuth } from "@/lib/auth-context";
import type { Role } from "@/lib/types";
import { cn } from "@/lib/utils";

interface NavItem {
  href: string;
  label: string;
  icon: LucideIcon;
}

const NAV_BY_ROLE: Record<Role, NavItem[]> = {
  student: [
    { href: "/dashboard/student", label: "My Overview", icon: LayoutDashboard },
    { href: "/dashboard/student/enrollments", label: "My Enrollments", icon: GraduationCap },
    { href: "/courses", label: "Browse Courses", icon: BookOpen },
  ],
  instructor: [
    { href: "/dashboard/instructor", label: "Overview", icon: LayoutDashboard },
    { href: "/dashboard/instructor/courses", label: "My Courses", icon: BookOpen },
    { href: "/dashboard/instructor/courses/new", label: "Add Course", icon: PlusCircle },
    { href: "/dashboard/instructor/students", label: "Enrolled Students", icon: UsersRound },
  ],
  admin: [
    { href: "/dashboard/admin", label: "Overview", icon: LayoutDashboard },
    { href: "/dashboard/admin/users", label: "All Users", icon: Users },
    { href: "/dashboard/admin/payments", label: "All Payments", icon: CreditCard },
    { href: "/dashboard/admin/courses", label: "All Courses", icon: BookOpen },
  ],
};

const ROLE_LABEL: Record<Role, string> = {
  student: "Student Dashboard",
  instructor: "Instructor Dashboard",
  admin: "Admin Dashboard",
};

export function DashboardShell({ children }: { children: React.ReactNode }) {
  const { user } = useAuth();
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  if (!user) return null;

  const items = NAV_BY_ROLE[user.role];

  const sidebar = (
    <div className="flex h-full flex-col">
      <div className="flex items-center gap-3 border-b border-slate-200 dark:border-slate-800 px-5 py-4">
        <span className="flex size-10 items-center justify-center rounded-full bg-indigo-600 font-bold text-white">
          {(user.name || "?").charAt(0).toUpperCase()}
        </span>
        <div className="min-w-0">
          <p className="truncate text-sm font-semibold text-slate-900 dark:text-slate-50">{user.name}</p>
          <p className="truncate text-xs text-slate-500 dark:text-slate-400">{user.email}</p>
        </div>
      </div>
      <p className="px-5 pb-1 pt-4 text-[11px] font-semibold uppercase tracking-wider text-slate-400">
        {ROLE_LABEL[user.role]}
      </p>
      <nav className="flex-1 space-y-1 px-3 py-2">
        {items.map((item) => {
          const active =
            item.href === "/courses"
              ? pathname === "/courses"
              : item.href.includes("/courses/new")
                ? pathname.includes("/courses/new")
                : pathname === item.href || pathname.startsWith(`${item.href}/`);
          return (
            <Link
              key={item.href}
              href={item.href}
              onClick={() => setOpen(false)}
              className={cn(
                "flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-all duration-200",
                active
                  ? "bg-indigo-600 text-white shadow-sm"
                  : "text-slate-600 dark:text-slate-300 hover:translate-x-0.5 hover:bg-indigo-50 hover:text-indigo-700 dark:hover:text-indigo-300 dark:hover:bg-indigo-500/10 dark:hover:text-indigo-300"
              )}
            >
              <item.icon className="size-4.5" />
              {item.label}
            </Link>
          );
        })}
      </nav>
      <div className="m-3 flex items-center gap-2 rounded-lg bg-slate-50 dark:bg-slate-900 px-3 py-2.5 text-xs text-slate-500 dark:text-slate-400">
        <ShieldCheck className="size-4 shrink-0 text-emerald-500" />
        Role-based access enforced on the server
      </div>
    </div>
  );

  return (
    <div className="mx-auto flex max-w-7xl gap-0 px-0 sm:px-6 sm:py-6 lg:px-8">
      <aside className="sticky top-16 hidden h-[calc(100vh-4rem)] w-64 shrink-0 self-start overflow-y-auto border-r border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 lg:block lg:rounded-xl lg:border lg:shadow-sm">
        {sidebar}
      </aside>

      <div className="min-w-0 flex-1 bg-white dark:bg-slate-900 px-4 py-6 sm:px-6 lg:bg-transparent lg:px-8 lg:py-0">
        <button
          className="mb-4 flex items-center gap-2 rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 px-3 py-2 text-sm font-medium shadow-sm lg:hidden"
          onClick={() => setOpen((v) => !v)}
        >
          {open ? <X className="size-4" /> : <Menu className="size-4" />} Dashboard menu
        </button>
        {open && (
          <div className="fade-up mb-4 overflow-hidden rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 shadow-sm lg:hidden" style={{ animationDuration: "0.25s" }}>
            {sidebar}
          </div>
        )}
        {children}
      </div>
    </div>
  );
}
