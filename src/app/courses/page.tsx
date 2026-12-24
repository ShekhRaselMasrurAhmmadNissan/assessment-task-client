"use client";

import { Suspense, useEffect, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { RotateCcw, Search } from "lucide-react";
import { api } from "@/lib/api";
import type { Course } from "@/lib/types";
import { CATEGORIES, LEVELS, SORT_OPTIONS } from "@/lib/constants";
import { CourseCard } from "@/components/courses/course-card";
import { CourseGridSkeleton, EmptyState, ErrorState } from "@/components/common/states";
import { Pagination } from "@/components/common/pagination";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";

const PAGE_SIZE = 9;

function FilterField({ label, className, children }: { label: string; className?: string; children: React.ReactNode }) {
  return (
    <div className={`space-y-1.5 ${className || ""}`}>
      <span className="block text-[11px] font-semibold uppercase tracking-wider text-slate-400">{label}</span>
      {children}
    </div>
  );
}

function CourseList() {
  const router = useRouter();
  const params = useSearchParams();
  const [searchInput, setSearchInput] = useState(params.get("search") || "");
  const [courses, setCourses] = useState<Course[]>([]);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const category = params.get("category") || "all";
  const level = params.get("level") || "all";
  const sort = params.get("sort") || "newest";
  const query = params.get("search") || "";
  const maxPrice = params.get("maxPrice") || "";

  const setParam = (key: string, value: string) => {
    const sp = new URLSearchParams(params.toString());
    if (!value || value === "all") sp.delete(key);
    else sp.set(key, value);
    sp.delete("page");
    setPage(1);
    router.replace(`/courses${sp.toString() ? `?${sp}` : ""}`, { scroll: false });
  };

  const load = async () => {
    setLoading(true);
    setError("");
    try {
      const res = await api.courses.list({
        search: query || undefined,
        category: category !== "all" ? category : undefined,
        level: level !== "all" ? level : undefined,
        sort,
        maxPrice: maxPrice || undefined,
        page,
        limit: PAGE_SIZE,
      });
      setCourses(res.items);
      setTotalPages(res.totalPages);
      setTotal(res.total);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not load courses");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [query, category, level, sort, maxPrice, page]);

  // Search-as-you-type: sync the input to the URL param after a short
  // debounce pause, so results update live while typing (400ms).
  useEffect(() => {
    const trimmed = searchInput.trim();
    if (trimmed === query) return;
    const timer = setTimeout(() => setParam("search", trimmed), 400);
    return () => clearTimeout(timer);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [searchInput, query]);

  const hasActiveFilters = Boolean(
    searchInput.trim() || query || category !== "all" || level !== "all" || sort !== "newest" || maxPrice
  );
  const resetFilters = () => {
    setSearchInput("");
    setPage(1);
    router.replace("/courses", { scroll: false });
  };

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      <div className="fade-up">
        <h1 className="text-3xl font-bold tracking-tight text-slate-950 dark:text-slate-50">All courses</h1>
        <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
          {total} {total === 1 ? "course" : "courses"} available — search, filter and sort server-side.
        </p>
      </div>

      {/* Filters (server-side via API query params) */}
      <form
        className="fade-up mt-6 grid gap-4 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 shadow-sm sm:grid-cols-2 xl:grid-cols-[1.6fr_1fr_1fr_1fr_1fr_auto] xl:items-end"
        style={{ animationDelay: "60ms" }}
        onSubmit={(e) => {
          e.preventDefault();
          setParam("search", searchInput.trim());
        }}
      >
        <FilterField label="Search courses" className="sm:col-span-2 xl:col-span-1">
          <div className="relative">
            <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-slate-400" />
            <Input
              type="search"
              value={searchInput}
              onChange={(e) => setSearchInput(e.target.value)}
              placeholder="Search courses…"
              className="h-11 pl-9"
            />
          </div>
        </FilterField>

        <FilterField label="Category">
          <Select value={category} onValueChange={(v) => setParam("category", v)}>
            <SelectTrigger aria-label="Category">
              <SelectValue placeholder="All categories" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All categories</SelectItem>
              {CATEGORIES.map((c) => (
                <SelectItem key={c} value={c}>{c}</SelectItem>
              ))}
            </SelectContent>
          </Select>
        </FilterField>

        <FilterField label="Level">
          <Select value={level} onValueChange={(v) => setParam("level", v)}>
            <SelectTrigger aria-label="Level">
              <SelectValue placeholder="All levels" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All levels</SelectItem>
              {LEVELS.map((l) => (
                <SelectItem key={l} value={l}>{l}</SelectItem>
              ))}
            </SelectContent>
          </Select>
        </FilterField>

        <FilterField label="Max price">
          <Select value={maxPrice || "any"} onValueChange={(v) => setParam("maxPrice", v === "any" ? "" : v)}>
            <SelectTrigger aria-label="Max price">
              <SelectValue placeholder="Any price" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="any">Any price</SelectItem>
              <SelectItem value="0">Free only</SelectItem>
              <SelectItem value="25">Under $25</SelectItem>
              <SelectItem value="50">Under $50</SelectItem>
              <SelectItem value="100">Under $100</SelectItem>
            </SelectContent>
          </Select>
        </FilterField>

        <FilterField label="Sort by">
          <Select value={sort} onValueChange={(v) => setParam("sort", v)}>
            <SelectTrigger aria-label="Sort">
              <SelectValue placeholder="Newest first" />
            </SelectTrigger>
            <SelectContent>
              {SORT_OPTIONS.map((o) => (
                <SelectItem key={o.value} value={o.value}>{o.label}</SelectItem>
              ))}
            </SelectContent>
          </Select>
        </FilterField>

        <div className="flex items-center gap-2 sm:col-span-2 xl:col-span-1">
          <Button type="submit" className="h-11 flex-1 xl:flex-none">Search</Button>
          {hasActiveFilters && (
            <Button
              type="button"
              variant="ghost"
              className="h-11 text-slate-500 dark:text-slate-400 transition-colors hover:text-rose-600 dark:hover:text-rose-400"
              onClick={resetFilters}
            >
              <RotateCcw /> Reset
            </Button>
          )}
        </div>
      </form>

      <div className="mt-8">
        {loading ? (
          <CourseGridSkeleton />
        ) : error ? (
          <ErrorState message={error} onRetry={load} />
        ) : courses.length === 0 ? (
          <EmptyState
            title="No courses match your filters"
            message="Try a different search term, category or price range."
            action={
              <Button
                variant="outline"
                size="sm"
                onClick={() => {
                  setSearchInput("");
                  router.replace("/courses");
                }}
              >
                Clear filters
              </Button>
            }
          />
        ) : (
          <>
            <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {courses.map((c, i) => (
                <CourseCard key={c.id} course={c} delay={(i % PAGE_SIZE) * 60} />
              ))}
            </div>
            <Pagination page={page} totalPages={totalPages} onChange={(p) => { setPage(p); window.scrollTo({ top: 0, behavior: "smooth" }); }} />
          </>
        )}
      </div>
    </div>
  );
}

export default function CoursesPage() {
  return (
    <Suspense fallback={<div className="mx-auto max-w-7xl px-4 py-10"><CourseGridSkeleton /></div>}>
      <CourseList />
    </Suspense>
  );
}
