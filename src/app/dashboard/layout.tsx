"use client";

import { useEffect } from "react";
import { usePathname, useRouter } from "next/navigation";
import { useAuth, roleHome } from "@/lib/auth-context";
import { DashboardShell } from "@/components/layout/dashboard-shell";
import { DashboardSkeleton } from "@/components/common/states";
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
      <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
        <DashboardSkeleton />
      </div>
    );
  }

  return <DashboardShell>{children}</DashboardShell>;
}
