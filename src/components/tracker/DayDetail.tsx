import { useEffect, useState } from "react";
import { dateKey } from "@/lib/constants";
import type { Goal } from "@/hooks/useTrackerData";

interface Props {
  date: Date;
  goals: Goal[];
  checks: Map<string, Set<string>>;
  notes: Map<string, string>;
  onToggle: (goalId: string, dk: string) => void;
  onSaveNote: (dk: string, text: string) => void;
}

export function DayDetail({ date, goals, checks, notes, onToggle, onSaveNote }: Props) {
  const dk = dateKey(date);
  const set = checks.get(dk) ?? new Set();
  const [note, setNote] = useState(notes.get(dk) ?? "");

  useEffect(() => {
    setNote(notes.get(dk) ?? "");
  }, [dk, notes]);

  return (
    <div className="rounded-md border bg-card p-5 space-y-4">
      <div>
        <div className="text-xs text-muted-foreground uppercase tracking-wide">Selected day</div>
        <div className="text-lg font-semibold">
          {date.toLocaleDateString(undefined, {
            weekday: "long",
            month: "long",
            day: "numeric",
            year: "numeric",
          })}
        </div>
      </div>

      {goals.length === 0 ? (
        <div className="text-sm text-muted-foreground">Add goals to start tracking.</div>
      ) : (
        <div className="space-y-2">
          {goals.map((g) => {
            const done = set.has(g.id);
            return (
              <button
                key={g.id}
                onClick={() => onToggle(g.id, dk)}
                className="flex items-center gap-3 w-full text-left px-3 py-2 rounded-md border hover:bg-muted/50 transition"
              >
                <span
                  className="h-5 w-5 rounded border-2 flex items-center justify-center shrink-0"
                  style={{
                    backgroundColor: done ? g.color : "transparent",
                    borderColor: g.color,
                  }}
                >
                  {done && <span className="text-white text-xs leading-none">✓</span>}
                </span>
                <span className="text-sm font-medium flex-1">{g.name}</span>
                <span className="text-xs text-muted-foreground">{g.category}</span>
              </button>
            );
          })}
        </div>
      )}

      <div>
        <label className="text-xs uppercase text-muted-foreground tracking-wide">Notes</label>
        <textarea
          value={note}
          onChange={(e) => setNote(e.target.value)}
          onBlur={() => {
            if (note !== (notes.get(dk) ?? "")) onSaveNote(dk, note);
          }}
          rows={3}
          placeholder="Reflections, wins, blockers…"
          className="mt-1 w-full px-3 py-2 rounded-md border bg-background text-sm resize-none focus:outline-none focus:ring-1 focus:ring-ring"
        />
      </div>
    </div>
  );
}
