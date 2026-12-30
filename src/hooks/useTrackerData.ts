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

export function useTrackerData(year: number) {
  const { user } = useAuth();
  const [goals, setGoals] = useState<Goal[]>([]);
  const [checks, setChecks] = useState<Map<string, Set<string>>>(new Map()); // dateKey -> set of goal_ids
  const [notes, setNotes] = useState<Map<string, string>>(new Map());
  const [loading, setLoading] = useState(true);

  const refresh = useCallback(async () => {
    if (!user) return;
    setLoading(true);
    const yearStart = `${year}-01-01`;
    const yearEnd = `${year}-12-31`;
    const [g, c, n] = await Promise.all([
      supabase.from("goals").select("*").eq("user_id", user.id).order("created_at"),
      supabase
        .from("checks")
        .select("goal_id, date_key, checked")
        .eq("user_id", user.id)
        .gte("date_key", yearStart)
        .lte("date_key", yearEnd),
      supabase
        .from("notes")
        .select("date_key, note_text")
        .eq("user_id", user.id)
        .gte("date_key", yearStart)
        .lte("date_key", yearEnd),
    ]);
    setGoals((g.data as Goal[]) ?? []);
    const cmap = new Map<string, Set<string>>();
    for (const row of c.data ?? []) {
      if (!row.checked) continue;
      const set = cmap.get(row.date_key) ?? new Set<string>();
      set.add(row.goal_id);
      cmap.set(row.date_key, set);
    }
    setChecks(cmap);
    const nmap = new Map<string, string>();
    for (const row of n.data ?? []) nmap.set(row.date_key, row.note_text);
    setNotes(nmap);
    setLoading(false);
  }, [user, year]);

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
