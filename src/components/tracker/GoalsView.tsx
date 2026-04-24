import { useState } from "react";
import { GOAL_COLORS, CATEGORIES } from "@/lib/constants";
import type { Goal } from "@/hooks/useTrackerData";
import { X, Plus } from "lucide-react";

interface Props {
  goals: Goal[];
  onAdd: (name: string, category: string, color: string) => void;
  onDelete: (id: string) => void;
}

export function GoalsView({ goals, onAdd, onDelete }: Props) {
  const [name, setName] = useState("");
  const [category, setCategory] = useState<string>(CATEGORIES[0]);
  const [color, setColor] = useState(GOAL_COLORS[3]);

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;
    onAdd(name.trim(), category, color);
    setName("");
  };

  return (
    <div className="space-y-6">
      <form onSubmit={submit} className="rounded-md border bg-card p-4 space-y-4">
        <div className="grid md:grid-cols-2 gap-3">
          <input
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="Goal name (e.g. Gym, Read)"
            className="px-3 py-2 rounded-md border bg-background text-sm focus:outline-none focus:ring-1 focus:ring-ring"
          />
          <select
            value={category}
            onChange={(e) => setCategory(e.target.value)}
            className="px-3 py-2 rounded-md border bg-background text-sm focus:outline-none focus:ring-1 focus:ring-ring"
          >
            {CATEGORIES.map((c) => (
              <option key={c} value={c}>
                {c}
              </option>
            ))}
          </select>
        </div>
        <div>
          <div className="text-xs text-muted-foreground mb-2">Color</div>
          <div className="flex flex-wrap gap-2">
            {GOAL_COLORS.map((c) => (
              <button
                key={c}
                type="button"
                onClick={() => setColor(c)}
                className="h-7 w-7 rounded-full border-2 transition"
                style={{
                  backgroundColor: c,
                  borderColor: color === c ? "var(--foreground)" : "transparent",
                }}
                aria-label={`color ${c}`}
              />
            ))}
          </div>
        </div>
        <button
          type="submit"
          className="inline-flex items-center gap-1.5 px-3 py-2 rounded-md bg-primary text-primary-foreground text-sm hover:opacity-90"
        >
          <Plus className="h-4 w-4" /> Add goal
        </button>
      </form>

      <div className="space-y-2">
        {goals.length === 0 ? (
          <div className="text-sm text-muted-foreground text-center py-8 border rounded-md bg-card">
            No goals yet. Add your first one above.
          </div>
        ) : (
          goals.map((g) => (
            <div
              key={g.id}
              className="flex items-center justify-between rounded-md border bg-card px-4 py-3"
            >
              <div className="flex items-center gap-3">
                <span
                  className="h-3 w-3 rounded-full"
                  style={{ backgroundColor: g.color }}
                />
                <span className="font-medium text-sm">{g.name}</span>
                <span className="text-xs text-muted-foreground px-2 py-0.5 rounded-full bg-muted">
                  {g.category}
                </span>
              </div>
              <button
                onClick={() => {
                  if (confirm(`Delete "${g.name}" and all its history?`)) onDelete(g.id);
                }}
                className="p-1.5 rounded hover:bg-muted text-muted-foreground hover:text-destructive"
                aria-label="delete"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
          ))
        )}
      </div>
    </div>
  );
}
