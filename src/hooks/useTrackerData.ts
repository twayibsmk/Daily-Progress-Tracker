import { useEffect, useState, useCallback } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/contexts/AuthContext";

export interface Goal {
  id: string;
  name: string;
  category: string;
  color: string;
  created_at: string;
}

export interface Check {
  goal_id: string;
  date_key: string;
  checked: boolean;
}

// Supabase caps how many rows one request returns, so read in pages.
async function fetchAllRows<T>(
  page: (from: number, to: number) => PromiseLike<{ data: T[] | null }>,
) {
  const rows: T[] = [];
  for (;;) {
    const { data } = await page(rows.length, rows.length + 999);
    if (!data?.length) return rows;
    rows.push(...data);
  }
}

export function useTrackerData() {
  const { user } = useAuth();
  const [goals, setGoals] = useState<Goal[]>([]);
  const [checks, setChecks] = useState<Map<string, Set<string>>>(new Map()); // dateKey -> set of goal_ids
  const [notes, setNotes] = useState<Map<string, string>>(new Map());
  const [loading, setLoading] = useState(true);

  const refresh = useCallback(async () => {
    if (!user) return;
    setLoading(true);
    // Load the full history: streaks and week/day views can cross into other years.
    const [g, c, n] = await Promise.all([
      supabase.from("goals").select("*").eq("user_id", user.id).order("created_at"),
      fetchAllRows((from, to) =>
        supabase
          .from("checks")
          .select("goal_id, date_key, checked")
          .eq("user_id", user.id)
          .order("date_key")
          .order("goal_id")
          .range(from, to),
      ),
      fetchAllRows((from, to) =>
        supabase
          .from("notes")
          .select("date_key, note_text")
          .eq("user_id", user.id)
          .order("date_key")
          .range(from, to),
      ),
    ]);
    setGoals((g.data as Goal[]) ?? []);
    const cmap = new Map<string, Set<string>>();
    for (const row of c) {
      if (!row.checked) continue;
      const set = cmap.get(row.date_key) ?? new Set<string>();
      set.add(row.goal_id);
      cmap.set(row.date_key, set);
    }
    setChecks(cmap);
    const nmap = new Map<string, string>();
    for (const row of n) nmap.set(row.date_key, row.note_text);
    setNotes(nmap);
    setLoading(false);
  }, [user]);

  useEffect(() => {
    refresh();
  }, [refresh]);

  const addGoal = async (name: string, category: string, color: string) => {
    if (!user) return;
    await supabase.from("goals").insert({ user_id: user.id, name, category, color });
    refresh();
  };

  const deleteGoal = async (id: string) => {
    await supabase.from("goals").delete().eq("id", id);
    refresh();
  };

  const toggleCheck = async (goalId: string, dk: string) => {
    if (!user) return;
    const isChecked = checks.get(dk)?.has(goalId) ?? false;
    // Optimistic update
    setChecks((prev) => {
      const m = new Map(prev);
      const s = new Set(m.get(dk) ?? []);
      if (isChecked) s.delete(goalId);
      else s.add(goalId);
      m.set(dk, s);
      return m;
    });
    if (isChecked) {
      await supabase.from("checks").delete().eq("goal_id", goalId).eq("date_key", dk);
    } else {
      await supabase
        .from("checks")
        .upsert(
          { user_id: user.id, goal_id: goalId, date_key: dk, checked: true },
          { onConflict: "goal_id,date_key" },
        );
    }
  };

  const saveNote = async (dk: string, text: string) => {
    if (!user) return;
    setNotes((prev) => {
      const m = new Map(prev);
      m.set(dk, text);
      return m;
    });
    await supabase
      .from("notes")
      .upsert(
        { user_id: user.id, date_key: dk, note_text: text },
        { onConflict: "user_id,date_key" },
      );
  };

  return { goals, checks, notes, loading, addGoal, deleteGoal, toggleCheck, saveNote, refresh };
}
