import Link from "next/link";
import { Clock, PlayCircle, Star, Users } from "lucide-react";
import type { Course } from "@/lib/types";
import { formatPrice } from "@/lib/utils";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";

export function CourseCard({ course, delay = 0 }: { course: Course; delay?: number }) {
  return (
    <article
      className="fade-up group flex flex-col overflow-hidden rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 shadow-sm transition-all duration-300 hover:-translate-y-1 hover:shadow-lg"
      style={{ animationDelay: `${delay}ms` }}
    >
      <Link href={`/courses/${course.id}`} className="relative block overflow-hidden">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={course.image || "https://picsum.photos/seed/learnmate/800/500"}
          alt={course.title}
          className="h-44 w-full object-cover transition-transform duration-500 group-hover:scale-105"
          loading="lazy"
        />
        <span className="absolute left-3 top-3 rounded-full bg-white/90 dark:bg-slate-900/90 px-2.5 py-1 text-xs font-semibold text-indigo-700 dark:text-indigo-300 shadow-sm backdrop-blur">
          {course.category}
        </span>
        <span className="absolute right-3 top-3 rounded-full bg-slate-950/70 px-2.5 py-1 text-xs font-semibold text-white backdrop-blur">
          {formatPrice(course.price)}
        </span>
      </Link>

      <div className="flex flex-1 flex-col p-5">
        <div className="mb-2 flex items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
          <Badge className="border-indigo-100 bg-indigo-50 text-indigo-700 dark:text-indigo-300 dark:border-indigo-500/30 dark:bg-indigo-500/15 dark:text-indigo-300">{course.level}</Badge>
          <span className="inline-flex items-center gap-1">
            <Star className="size-3.5 fill-amber-400 text-amber-400" />
            {course.rating ? course.rating.toFixed(1) : "New"}
          </span>
          <span className="inline-flex items-center gap-1">
            <Users className="size-3.5" /> {course.enrolledCount} enrolled
          </span>
        </div>

        <Link href={`/courses/${course.id}`} className="transition-colors hover:text-indigo-700 dark:hover:text-indigo-300">
          <h3 className="line-clamp-2 text-base font-semibold leading-snug text-slate-950 dark:text-slate-50">{course.title}</h3>
        </Link>
        <p className="mt-1.5 line-clamp-2 flex-1 text-sm text-slate-500 dark:text-slate-400">{course.description}</p>

        <p className="mt-3 text-xs text-slate-500 dark:text-slate-400">
          by <span className="font-medium text-slate-700 dark:text-slate-200">{course.instructor.name || "Instructor"}</span>
        </p>
        <div className="mt-2 flex items-center gap-4 text-xs text-slate-500 dark:text-slate-400">
          <span className="inline-flex items-center gap-1"><Clock className="size-3.5" /> {course.durationHours}h</span>
          <span className="inline-flex items-center gap-1"><PlayCircle className="size-3.5" /> {course.lessons} lessons</span>
        </div>

        <Button asChild className="mt-4 w-full">
          <Link href={`/courses/${course.id}`}>View course</Link>
        </Button>
      </div>
    </article>
  );
}
