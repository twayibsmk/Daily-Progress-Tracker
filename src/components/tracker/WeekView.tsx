import { useState, useEffect } from "react";
import { addDays, dateKey, startOfWeek } from "@/lib/constants";
import type { Goal } from "@/hooks/useTrackerData";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { DayDetail } from "./DayDetail";

const DAY_NAMES = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];

interface Props {
  goals: Goal[];
  checks: Map<string, Set<string>>;
  notes: Map<string, string>;
  initialDate: Date;
  onToggle: (goalId: string, dk: string) => void;
  onSaveNote: (dk: string, text: string) => void;
}

export function WeekView({ goals, checks, notes, initialDate, onToggle, onSaveNote }: Props) {
  const [weekStart, setWeekStart] = useState(() => startOfWeek(initialDate));
  const [selected, setSelected] = useState<Date>(initialDate);

  useEffect(() => {
    setWeekStart(startOfWeek(initialDate));
    setSelected(initialDate);
  }, [initialDate]);

  const days = Array.from({ length: 7 }, (_, i) => addDays(weekStart, i));
  const today = new Date();
  today.setHours(0, 0, 0, 0);

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <div className="text-sm text-muted-foreground">
          Week of {weekStart.toLocaleDateString(undefined, { month: "short", day: "numeric" })}
        </div>
        <div className="flex items-center gap-1">
          <button
            onClick={() => setWeekStart(addDays(weekStart, -7))}
            className="p-1.5 rounded hover:bg-muted"
          >
            <ChevronLeft className="h-4 w-4" />
          </button>
          <button
            onClick={() => {
              setWeekStart(startOfWeek(new Date()));
              setSelected(new Date());
            }}
            className="px-3 py-1 text-xs rounded border hover:bg-muted"
          >
            Today
          </button>
          <button
            onClick={() => setWeekStart(addDays(weekStart, 7))}
            className="p-1.5 rounded hover:bg-muted"
          >
            <ChevronRight className="h-4 w-4" />
          </button>
        </div>
      </div>

      <div className="grid grid-cols-7 gap-2">
        {days.map((d, i) => {
          const dk = dateKey(d);
          const set = checks.get(dk) ?? new Set();
          const isToday = d.getTime() === today.getTime();
          const isSel = dateKey(selected) === dk;
          return (
            <div
              key={dk}
              className={`rounded-md border bg-card p-2 cursor-pointer transition ${
                isSel ? "border-foreground" : ""
              }`}
              onClick={() => setSelected(d)}
            >
              <div className="text-[10px] uppercase text-muted-foreground">{DAY_NAMES[i]}</div>
              <div className={`text-base font-semibold ${isToday ? "text-foreground" : ""}`}>
                {d.getDate()}
              </div>
              <div className="mt-2 space-y-1">
                {goals.slice(0, 6).map((g) => {
                  const done = set.has(g.id);
                  return (
                    <button
                      key={g.id}
                      onClick={(e) => {
                        e.stopPropagation();
                        onToggle(g.id, dk);
                      }}
                      className="flex items-center gap-1.5 w-full text-[11px] hover:opacity-80"
                      title={g.name}
                    >
                      <span
                        className="h-3 w-3 rounded-sm border flex items-center justify-center shrink-0"
                        style={{
                          backgroundColor: done ? g.color : "transparent",
                          borderColor: g.color,
                        }}
                      >
                        {done && <span className="text-white text-[8px] leading-none">✓</span>}
                      </span>
                      <span className="truncate text-muted-foreground">{g.name}</span>
                    </button>
                  );
                })}
                {goals.length > 6 && (
                  <div className="text-[10px] text-muted-foreground">+{goals.length - 6}</div>
                )}
              </div>
            </div>
          );
        })}
      </div>

      <DayDetail
        date={selected}
        goals={goals}
        checks={checks}
        notes={notes}
        onToggle={onToggle}
        onSaveNote={onSaveNote}
      />
    </div>
  );
}
