import Link from "next/link";
import { Badge } from "@/components/ui/badge";
import { STATUS_STYLES } from "@/lib/constants";
import type { Enrollment } from "@/lib/types";
import { formatDate, formatPrice } from "@/lib/utils";
import { cn } from "@/lib/utils";

export function StatusBadge({ status }: { status: string }) {
  return <Badge className={cn("border-0", STATUS_STYLES[status] || "bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-200")}>{status}</Badge>;
}

export function EnrollmentRow({
  enrollment,
  showStudent = false,
  showCourse = true,
  action,
}: {
  enrollment: Enrollment;
  showStudent?: boolean;
  showCourse?: boolean;
  action?: React.ReactNode;
}) {
  return (
    <div className="flex flex-col gap-3 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 transition-shadow hover:shadow-sm sm:flex-row sm:items-center">
      {showCourse && enrollment.course.image && (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={enrollment.course.image} alt="" className="h-14 w-24 shrink-0 rounded-lg object-cover" />
      )}
      <div className="min-w-0 flex-1">
        {showCourse && (
          <Link href={`/courses/${enrollment.course.id}`} className="font-medium text-slate-900 dark:text-slate-50 hover:text-indigo-700 dark:hover:text-indigo-300">
            {enrollment.course.title || "Course"}
          </Link>
        )}
        {showStudent && (
          <p className="font-medium text-slate-900 dark:text-slate-50">
            {enrollment.student.name} <span className="text-sm font-normal text-slate-400">· {enrollment.student.email}</span>
          </p>
        )}
        <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
          Enrolled {formatDate(enrollment.createdAt)} · {formatPrice(enrollment.amountPaid || enrollment.course.price)}
          {enrollment.paymentStatus === "paid" ? " · Paid" : " · Payment pending"}
        </p>
      </div>
      <div className="flex items-center gap-2">
        <StatusBadge status={enrollment.status} />
        <Badge className={enrollment.paymentStatus === "paid" ? "border-0 bg-emerald-100 text-emerald-800 dark:text-emerald-300 dark:bg-emerald-500/15 dark:text-emerald-300" : "border-0 bg-amber-100 text-amber-800 dark:bg-amber-500/15 dark:text-amber-300"}>
          {enrollment.paymentStatus === "paid" ? "Paid" : "Unpaid"}
        </Badge>
        {action}
      </div>
    </div>
  );
}
