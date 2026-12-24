"use client";

import { useEffect } from "react";
import { usePathname, useRouter } from "next/navigation";
import { ShieldAlert } from "lucide-react";
import { useAuth, roleHome } from "@/lib/auth-context";
import type { Role } from "@/lib/types";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/badge";

/**
 * Client-side private route guard (in addition to proxy.ts):
 * - not logged in  -> /signin?redirect=<intended page>
 * - wrong role     -> the user's own dashboard
 */
export function AuthGuard({ roles, children }: { roles?: Role[]; children: React.ReactNode }) {
  const { user, loading } = useAuth();
  const router = useRouter();
  const pathname = usePathname();

  useEffect(() => {
    if (loading) return;
    if (!user) {
      router.replace(`/signin?redirect=${encodeURIComponent(pathname)}`);
    } else if (roles && !roles.includes(user.role)) {
      router.replace(roleHome(user.role));
    }
  }, [user, loading, roles, router, pathname]);

  if (loading) {
    return (
      <div className="mx-auto w-full max-w-sm space-y-3 px-4 py-24" aria-busy="true">
        <Skeleton className="mx-auto h-5 w-48" />
        <Skeleton className="h-4 w-full" />
        <Skeleton className="mx-auto h-4 w-2/3" />
      </div>
    );
  }
  if (!user) return null;
  if (roles && !roles.includes(user.role)) {
    return (
      <div className="mx-auto flex max-w-md flex-col items-center gap-3 py-24 text-center">
        <ShieldAlert className="size-10 text-rose-500" />
        <h2 className="text-lg font-semibold">Access denied</h2>
        <p className="text-sm text-slate-500 dark:text-slate-400">This area belongs to {roles.join(" / ")}. Your role is “{user.role}”.</p>
        <Button onClick={() => router.push(roleHome(user.role))}>Go to my dashboard</Button>
      </div>
    );
  }
  return <>{children}</>;
}
