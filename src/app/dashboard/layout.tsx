"use client";

import { useEffect } from "react";
import { usePathname, useRouter } from "next/navigation";
import { useAuth, roleHome } from "@/lib/auth-context";
import { DashboardShell } from "@/components/layout/dashboard-shell";
import { Spinner } from "@/components/common/states";
import type { Role } from "@/lib/types";

const SEGMENT_ROLE: Record<string, Role> = {
  student: "student",
  instructor: "instructor",
  admin: "admin",
};

export default function DashboardLayout({ children }: { children: React.ReactNode }) {
  const { user, loading } = useAuth();
  const pathname = usePathname();
  const router = useRouter();

  const segment = pathname.split("/")[2]; // /dashboard/<segment>/...
  const requiredRole = SEGMENT_ROLE[segment];
  // Admins may open the instructor course editor (e.g. from All Courses).
  const allowed =
    !user || !requiredRole || user.role === requiredRole || (requiredRole === "instructor" && user.role === "admin");

  useEffect(() => {
    if (loading) return;
    if (!user) {
      router.replace(`/signin?redirect=${encodeURIComponent(pathname)}`);
    } else if (!allowed) {
      router.replace(roleHome(user.role));
    }
  }, [user, loading, allowed, pathname, router]);

  if (loading || !user || !allowed) {
    return (
      <div className="flex items-center justify-center gap-2 py-24 text-sm text-slate-500 dark:text-slate-400">
        <Spinner className="size-5" /> Loading your dashboard…
      </div>
    );
  }

  return <DashboardShell>{children}</DashboardShell>;
}
