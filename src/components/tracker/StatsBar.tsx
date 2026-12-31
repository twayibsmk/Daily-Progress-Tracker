import { useMemo } from "react";
import { dateKey, daysInYear, dayOfYear, currentStreak } from "@/lib/constants";
import type { Goal } from "@/hooks/useTrackerData";

interface Props {
  goals: Goal[];
  checks: Map<string, Set<string>>;
  year: number;
}

export function StatsBar({ goals, checks, year }: Props) {
  const today = new Date();
  const tdk = dateKey(today);
  const todayDone = checks.get(tdk)?.size ?? 0;

  const { streak, completion } = useMemo(() => {
    if (goals.length === 0) return { streak: 0, completion: 0 };
    // Completion: percentage across logged days
    let total = 0;
    let logged = 0;
    for (const [key, set] of checks) {
      if (!key.startsWith(`${year}-`)) continue;
      total += goals.length;
      logged += set.size;
    }
    const pct = total === 0 ? 0 : Math.round((logged / total) * 100);
    return { streak: currentStreak(checks, goals.length), completion: pct };
  }, [goals, checks, year]);

  const isCurrentYear = today.getFullYear() === year;
  const totalDays = daysInYear(year);
  const progressDay = isCurrentYear ? dayOfYear(today) : year < today.getFullYear() ? totalDays : 0;
  const progressPct = Math.round((progressDay / totalDays) * 100);

  const cards = [
    { label: "Goals", value: goals.length },
    { label: "Today", value: `${todayDone}/${goals.length}` },
    { label: "Streak", value: `${streak}d` },
    { label: "Completion", value: `${completion}%` },
  ];

  return (
    <div className="space-y-3">
      <div className="grid grid-cols-2 md:grid-cols-4 gap-2">
        {cards.map((c) => (
          <div key={c.label} className="rounded-md border bg-card px-4 py-3">
            <div className="text-xs uppercase tracking-wide text-muted-foreground">{c.label}</div>
            <div className="text-2xl font-semibold mt-1 tabular-nums">{c.value}</div>
          </div>
        ))}
      </div>
      <div className="rounded-md border bg-card px-4 py-3">
        <div className="flex items-center justify-between text-xs text-muted-foreground mb-2">
          <span>{year} progress</span>
          <span className="tabular-nums">
            Day {progressDay} of {totalDays} · {progressPct}%
          </span>
        </div>
        <div className="h-1.5 w-full bg-muted rounded-full overflow-hidden">
          <div
            className="h-full bg-foreground transition-all"
            style={{ width: `${progressPct}%` }}
          />
        </div>
      </div>
    </div>
  );
}
