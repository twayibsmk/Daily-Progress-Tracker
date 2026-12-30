import { dateKey, daysInMonth } from "@/lib/constants";
import type { Goal } from "@/hooks/useTrackerData";

const MONTHS = [
  "January",
  "February",
  "March",
  "April",
  "May",
  "June",
  "July",
  "August",
  "September",
  "October",
  "November",
  "December",
];

interface Props {
  year: number;
  goals: Goal[];
  checks: Map<string, Set<string>>;
  onPickDay: (d: Date) => void;
}

export function YearView({ year, goals, checks, onPickDay }: Props) {
  const total = goals.length;

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-3">
      {MONTHS.map((name, m) => {
        const days = daysInMonth(year, m);
        let full = 0;
        let partial = 0;
        const dots: { d: number; state: "full" | "partial" | "none" }[] = [];
        for (let d = 1; d <= days; d++) {
          const k = dateKey(new Date(year, m, d));
          const done = checks.get(k)?.size ?? 0;
          let state: "full" | "partial" | "none" = "none";
          if (total > 0 && done === total) {
            state = "full";
            full++;
          } else if (done > 0) {
            state = "partial";
            partial++;
          }
          dots.push({ d, state });
        }
        return (
          <button
            key={m}
            onClick={() => onPickDay(new Date(year, m, 1))}
            className="text-left rounded-md border bg-card p-4 hover:border-foreground/30 transition"
          >
            <div className="flex items-center justify-between mb-3">
              <div className="text-sm font-medium">{name}</div>
              <div className="text-xs text-muted-foreground tabular-nums">
                {full}✓ · {partial}~
              </div>
            </div>
            <div className="grid grid-cols-7 gap-1">
              {dots.map(({ d, state }) => (
                <div
                  key={d}
                  className="aspect-square rounded-sm"
                  style={{
                    backgroundColor:
                      state === "full"
                        ? "var(--success)"
                        : state === "partial"
                          ? "var(--warning)"
                          : "var(--neutral-dot)",
                  }}
                  title={`${name} ${d}`}
                />
              ))}
            </div>
          </button>
        );
      })}
    </div>
  );
}
