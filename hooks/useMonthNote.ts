"use client";

import { useEffect, useState } from "react";
import { supabase } from "../app/supabase";

export function useMonthNote(period: string) {
  const [note, setNote] = useState("");
  const [savedNote, setSavedNote] = useState("");
  const [isSaving, setIsSaving] = useState(false);

  useEffect(() => {
    if (!period) return;
    let cancelled = false;

    const fetch = async () => {
      const { data } = await supabase
        .from("month_notes")
        .select("note")
        .eq("period", period)
        .maybeSingle();

      if (!cancelled) {
        const text = data?.note ?? "";
        setNote(text);
        setSavedNote(text);
      }
    };

    void fetch();
    return () => { cancelled = true; };
  }, [period]);

  const saveNote = async () => {
    setIsSaving(true);

    const { error } = await supabase
      .from("month_notes")
      .upsert({ period, note, updated_at: new Date().toISOString() }, { onConflict: "period" });

    setIsSaving(false);

    if (!error) setSavedNote(note);
  };

  return { note, setNote, savedNote, saveNote, isSaving };
}
