import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { useAuth } from "@/contexts/AuthContext";
import { useTrackerData } from "@/hooks/useTrackerData";
import { StatsBar } from "@/components/tracker/StatsBar";
import { GoalsView } from "@/components/tracker/GoalsView";
import { YearView } from "@/components/tracker/YearView";
import { WeekView } from "@/components/tracker/WeekView";
import { DayView } from "@/components/tracker/DayView";
import { ChevronLeft, ChevronRight, LogOut } from "lucide-react";

export const Route = createFileRoute("/")({
  component: Index,
});

type Tab = "goals" | "year" | "week" | "day";

function Index() {
  const { user, loading, signOut } = useAuth();
  const navigate = useNavigate();
  const [year, setYear] = useState(() => new Date().getFullYear());
  const [tab, setTab] = useState<Tab>("year");
  const [weekDate, setWeekDate] = useState<Date>(() => {
    const d = new Date();
    d.setHours(0, 0, 0, 0);
    return d;
  });

  useEffect(() => {
    if (!loading && !user) navigate({ to: "/auth" });
  }, [user, loading, navigate]);

  const data = useTrackerData(year);

  if (loading || !user) {
    return (
      <div className="min-h-screen flex items-center justify-center text-sm text-muted-foreground">
        Loading…
      </div>
    );
  }

  const tabs: { id: Tab; label: string }[] = [
    { id: "goals", label: "Goals" },
    { id: "year", label: "Year" },
    { id: "week", label: "Week" },
    { id: "day", label: "Day" },
  ];

  return (
    <div className="min-h-screen bg-background">
      <div className="max-w-6xl mx-auto px-4 py-6 space-y-6">
        <header className="flex items-center justify-between">
          <h1 className="text-xl font-semibold tracking-tight">Daily Progress Tracker</h1>
          <div className="flex items-center gap-3">
            <div className="flex items-center gap-1 border rounded-md">
              <button
                onClick={() => setYear((y) => y - 1)}
                className="p-1.5 hover:bg-muted rounded-l-md"
              >
                <ChevronLeft className="h-4 w-4" />
              </button>
              <span className="px-2 text-sm font-medium tabular-nums">{year}</span>
              <button
                onClick={() => setYear((y) => y + 1)}
                className="p-1.5 hover:bg-muted rounded-r-md"
              >
                <ChevronRight className="h-4 w-4" />
              </button>
            </div>
            <button
              onClick={() => signOut()}
              className="p-1.5 rounded-md hover:bg-muted text-muted-foreground"
              aria-label="sign out"
            >
              <LogOut className="h-4 w-4" />
            </button>
          </div>
        </header>

        <StatsBar goals={data.goals} checks={data.checks} year={year} />

        <nav className="flex gap-1 border-b">
          {tabs.map((t) => (
            <button
              key={t.id}
              onClick={() => setTab(t.id)}
              className={`px-4 py-2 text-sm font-medium border-b-2 -mb-px transition ${
                tab === t.id
                  ? "border-foreground text-foreground"
                  : "border-transparent text-muted-foreground hover:text-foreground"
              }`}
            >
              {t.label}
            </button>
          ))}
        </nav>

        <main>
          {tab === "goals" && (
            <GoalsView goals={data.goals} onAdd={data.addGoal} onDelete={data.deleteGoal} />
          )}
          {tab === "year" && (
            <YearView
              year={year}
              goals={data.goals}
              checks={data.checks}
              onPickDay={(d) => {
                setWeekDate(d);
                setTab("week");
              }}
            />
          )}
          {tab === "week" && (
            <WeekView
              goals={data.goals}
              checks={data.checks}
              notes={data.notes}
              initialDate={weekDate}
              onToggle={data.toggleCheck}
              onSaveNote={data.saveNote}
            />
          )}
          {tab === "day" && (
            <DayView
              goals={data.goals}
              checks={data.checks}
              notes={data.notes}
              onToggle={data.toggleCheck}
              onSaveNote={data.saveNote}
            />
          )}
        </main>
      </div>
    </div>
  );
}
