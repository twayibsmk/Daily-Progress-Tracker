import { useState } from "react";
import { addDays } from "@/lib/constants";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { DayDetail } from "./DayDetail";
import type { Goal } from "@/hooks/useTrackerData";

interface Props {
  goals: Goal[];
  checks: Map<string, Set<string>>;
  notes: Map<string, string>;
  onToggle: (goalId: string, dk: string) => void;
  onSaveNote: (dk: string, text: string) => void;
}

export function DayView({ goals, checks, notes, onToggle, onSaveNote }: Props) {
  const [date, setDate] = useState(() => {
    const d = new Date();
    d.setHours(0, 0, 0, 0);
    return d;
  });

  return (
    <div className="space-y-4 max-w-2xl mx-auto">
      <div className="flex items-center justify-between">
        <button onClick={() => setDate(addDays(date, -1))} className="p-1.5 rounded hover:bg-muted">
          <ChevronLeft className="h-4 w-4" />
        </button>
        <button
          onClick={() => {
            const d = new Date();
            d.setHours(0, 0, 0, 0);
            setDate(d);
          }}
          className="px-3 py-1 text-xs rounded border hover:bg-muted"
        >
          Today
        </button>
        <button onClick={() => setDate(addDays(date, 1))} className="p-1.5 rounded hover:bg-muted">
          <ChevronRight className="h-4 w-4" />
        </button>
      </div>
      <DayDetail
        date={date}
        goals={goals}
        checks={checks}
        notes={notes}
        onToggle={onToggle}
        onSaveNote={onSaveNote}
      />
    </div>
  );
}
