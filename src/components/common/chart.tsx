import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { cn } from "@/lib/utils";

interface Point {
  label: string;
  value: number;
  revenue?: number;
}

/** Lightweight CSS bar chart — animated grow, no chart library needed. */
export function BarChart({
  title,
  data,
  formatValue,
  className,
}: {
  title: string;
  data: Point[];
  formatValue?: (v: number) => string;
  className?: string;
}) {
  const max = Math.max(...data.map((d) => d.value), 1);
  return (
    <Card className={cn("transition-shadow hover:shadow-md", className)}>
      <CardHeader>
        <CardTitle className="text-base">{title}</CardTitle>
        <p className="text-xs text-slate-500 dark:text-slate-400">Last 6 months</p>
      </CardHeader>
      <CardContent>
        <div className="flex h-44 items-end gap-3 sm:gap-5">
          {data.map((d, i) => (
            <div key={i} className="group flex flex-1 flex-col items-center gap-2">
              <span className="text-xs font-semibold text-slate-600 dark:text-slate-300 opacity-0 transition-opacity group-hover:opacity-100">
                {formatValue ? formatValue(d.value) : d.value}
              </span>
              <div className="flex h-32 w-full items-end">
                <div
                  className="w-full origin-bottom animate-bar-grow rounded-t-md bg-indigo-500/90 transition-colors group-hover:bg-indigo-400"
                  style={{
                    height: `${Math.max((d.value / max) * 100, d.value > 0 ? 4 : 1.5)}%`,
                    animationDelay: `${i * 70}ms`,
                  }}
                  title={`${d.label}: ${d.value}`}
                />
              </div>
              <span className="text-xs text-slate-500 dark:text-slate-400">{d.label}</span>
            </div>
          ))}
        </div>
      </CardContent>
    </Card>
  );
}
