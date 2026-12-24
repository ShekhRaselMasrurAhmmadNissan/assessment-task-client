"use client";

import { useEffect, useState } from "react";
import { Ban, Search, ShieldCheck } from "lucide-react";
import { api } from "@/lib/api";
import { useAuth } from "@/lib/auth-context";
import type { Role, User } from "@/lib/types";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { EmptyState, ErrorState, PageHeader, Spinner, TableSkeleton } from "@/components/common/states";
import { Pagination } from "@/components/common/pagination";
import { formatDate } from "@/lib/utils";
import { toast } from "sonner";
import { ConfirmDialog } from "@/components/common/confirm-dialog";

const ROLE_STYLES: Record<Role, string> = {
  student: "bg-sky-100 text-sky-800 dark:bg-sky-500/15 dark:text-sky-300",
  instructor: "bg-indigo-100 text-indigo-800 dark:text-indigo-300 dark:bg-indigo-500/20 dark:text-indigo-300",
  admin: "bg-violet-100 text-violet-800 dark:bg-violet-500/15 dark:text-violet-300",
};

type ConfirmState =
  | { kind: "role"; user: User; role: Role }
  | { kind: "block"; user: User }
  | null;

export default function AdminUsersPage() {
  const { user: me } = useAuth();
  const [users, setUsers] = useState<User[]>([]);
  const [search, setSearch] = useState("");
  const [appliedSearch, setAppliedSearch] = useState("");
  const [roleFilter, setRoleFilter] = useState("all");
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [confirmState, setConfirmState] = useState<ConfirmState>(null);
  const [busyId, setBusyId] = useState("");

  const load = async () => {
    setLoading(true);
    setError("");
    try {
      const res = await api.users.list({
        search: appliedSearch || undefined,
        role: roleFilter !== "all" ? roleFilter : undefined,
        page,
        limit: 10,
      });
      setUsers(res.items);
      setTotalPages(res.totalPages);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not load users");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [appliedSearch, roleFilter, page]);

  const doConfirm = async () => {
    if (!confirmState) return;
    const state = confirmState;
    setConfirmState(null);
    const target = state.user;
    setBusyId(target.id);
    try {
      if (state.kind === "role") {
        await api.users.updateRole(target.id, state.role);
        toast.success(`${target.name} is now a ${state.role}`);
      } else {
        await api.users.setBlocked(target.id, !target.isBlocked);
        toast.success(`${target.name} ${target.isBlocked ? "unblocked" : "blocked"}`);
      }
      await load();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Update failed");
    } finally {
      setBusyId("");
    }
  };

  const selectCls =
    "flex h-10 rounded-md border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-3 py-2 text-sm shadow-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500";

  return (
    <div>
      <PageHeader title="All users" subtitle="Change roles and block/unblock accounts" />

      <form
        className="mb-6 flex flex-col gap-3 sm:flex-row"
        onSubmit={(e) => {
          e.preventDefault();
          setPage(1);
          setAppliedSearch(search.trim());
        }}
      >
        <div className="relative flex-1">
          <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-slate-400" />
          <Input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search by name or email…" className="pl-9" />
        </div>
        <select aria-label="Filter by role" className={selectCls} value={roleFilter} onChange={(e) => { setRoleFilter(e.target.value); setPage(1); }}>
          <option value="all">All roles</option>
          <option value="student">Student</option>
          <option value="instructor">Instructor</option>
          <option value="admin">Admin</option>
        </select>
        <Button type="submit" variant="secondary">Search</Button>
      </form>

      {loading ? (
        <TableSkeleton rows={6} />
      ) : error ? (
        <ErrorState message={error} onRetry={load} />
      ) : users.length === 0 ? (
        <EmptyState title="No users found" message="Try a different search or role filter." />
      ) : (
        <>
          <div className="overflow-x-auto rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 shadow-sm">
            <table className="w-full min-w-[720px] text-left text-sm">
              <thead>
                <tr className="border-b border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900 text-xs uppercase tracking-wide text-slate-500 dark:text-slate-400">
                  <th className="px-4 py-3 font-semibold">User</th>
                  <th className="px-4 py-3 font-semibold">Role</th>
                  <th className="px-4 py-3 font-semibold">Status</th>
                  <th className="px-4 py-3 font-semibold">Joined</th>
                  <th className="px-4 py-3 text-right font-semibold">Actions</th>
                </tr>
              </thead>
              <tbody>
                {users.map((u) => {
                  const isMe = me?.id === u.id;
                  return (
                    <tr key={u.id} className="border-b border-slate-100 dark:border-slate-800 transition-colors last:border-0 hover:bg-slate-50/70 dark:hover:bg-slate-800/70">
                      <td className="px-4 py-3">
                        <div className="flex items-center gap-3">
                          <span className="flex size-9 shrink-0 items-center justify-center rounded-full bg-indigo-600 text-xs font-bold text-white">
                            {(u.name || "?").charAt(0).toUpperCase()}
                          </span>
                          <span>
                            <span className="block font-medium text-slate-900 dark:text-slate-50">{u.name} {isMe && <span className="text-xs font-normal text-slate-400">(you)</span>}</span>
                            <span className="block text-xs text-slate-500 dark:text-slate-400">{u.email}</span>
                          </span>
                        </div>
                      </td>
                      <td className="px-4 py-3">
                        <Badge className={`border-0 capitalize ${ROLE_STYLES[u.role]}`}>{u.role}</Badge>
                      </td>
                      <td className="px-4 py-3">
                        {u.isBlocked ? (
                          <Badge className="border-0 bg-rose-100 text-rose-800 dark:bg-rose-500/15 dark:text-rose-300">Blocked</Badge>
                        ) : (
                          <Badge className="border-0 bg-emerald-100 text-emerald-800 dark:text-emerald-300 dark:bg-emerald-500/15 dark:text-emerald-300">Active</Badge>
                        )}
                      </td>
                      <td className="px-4 py-3 text-slate-500 dark:text-slate-400">{formatDate(u.createdAt)}</td>
                      <td className="px-4 py-3">
                        <div className="flex items-center justify-end gap-2">
                          <select
                            aria-label={`Change role for ${u.name}`}
                            className="h-9 rounded-md border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-2 text-sm shadow-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 disabled:opacity-50"
                            value={u.role}
                            disabled={isMe || busyId === u.id}
                            onChange={(e) => {
                              const role = e.target.value as Role;
                              if (role !== u.role) setConfirmState({ kind: "role", user: u, role });
                            }}
                          >
                            <option value="student">Student</option>
                            <option value="instructor">Instructor</option>
                            <option value="admin">Admin</option>
                          </select>
                          <Button
                            size="sm"
                            variant="outline"
                            disabled={isMe || busyId === u.id}
                            className={u.isBlocked ? "text-emerald-700 hover:bg-emerald-50 dark:text-emerald-400 dark:hover:bg-emerald-500/10" : "text-rose-600 dark:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-500/10 hover:text-rose-700 dark:hover:text-rose-300 dark:hover:bg-rose-500/10"}
                            onClick={() => setConfirmState({ kind: "block", user: u })}
                          >
                            {busyId === u.id ? <Spinner /> : u.isBlocked ? <ShieldCheck /> : <Ban />}
                            {u.isBlocked ? "Unblock" : "Block"}
                          </Button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
          <Pagination page={page} totalPages={totalPages} onChange={setPage} />
        </>
      )}

      <ConfirmDialog
        open={!!confirmState}
        onOpenChange={(o) => !o && setConfirmState(null)}
        title={
          confirmState?.kind === "role"
            ? `Change role to ${confirmState.role}?`
            : confirmState?.user.isBlocked
              ? `Unblock ${confirmState?.user.name}?`
              : confirmState
                ? `Block ${confirmState.user.name}?`
                : ""
        }
        description={
          confirmState?.kind === "role"
            ? `${confirmState.user.name} will get ${confirmState.role} permissions right away.`
            : confirmState?.user.isBlocked
              ? "This user will be able to sign in and use the platform again."
              : "This user will be blocked from signing in and using the API until you unblock them."
        }
        confirmLabel={confirmState?.kind === "role" ? "Change role" : confirmState?.user.isBlocked ? "Unblock user" : "Block user"}
        destructive={confirmState?.kind === "block" && !confirmState.user.isBlocked}
        onConfirm={doConfirm}
      />
    </div>
  );
}
