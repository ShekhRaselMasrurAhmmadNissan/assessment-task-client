"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { useAuth, roleHome } from "@/lib/auth-context";
import { Spinner } from "@/components/common/states";

export default function DashboardIndexPage() {
  const { user, loading } = useAuth();
  const router = useRouter();

  useEffect(() => {
    if (loading) return;
    if (!user) router.replace(`/signin?redirect=${encodeURIComponent("/dashboard")}`);
    else router.replace(roleHome(user.role));
  }, [user, loading, router]);

  return (
    <div className="flex items-center justify-center gap-2 py-24 text-sm text-slate-500 dark:text-slate-400">
      <Spinner className="size-5" /> Redirecting to your dashboard…
    </div>
  );
}
