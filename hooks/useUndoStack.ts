"use client";

import { useCallback, useState } from "react";
import type { Cost } from "../types/finance";

type UndoEntry = {
  id: string;
  type: "delete_cost";
  data: Cost;
  label: string;
  timestamp: number;
};

const MAX_UNDO = 5;

export function useUndoStack() {
  const [stack, setStack] = useState<UndoEntry[]>([]);

  const pushUndo = useCallback((entry: Omit<UndoEntry, "id" | "timestamp">) => {
    setStack((prev) => [
      { ...entry, id: Date.now().toString(), timestamp: Date.now() },
      ...prev.slice(0, MAX_UNDO - 1),
    ]);
  }, []);

  const popUndo = useCallback((): UndoEntry | null => {
    const top = stack[0] ?? null;
    if (top) setStack((prev) => prev.slice(1));
    return top;
  }, [stack]);

  const clearUndo = useCallback(() => setStack([]), []);

  return {
    undoStack: stack,
    canUndo: stack.length > 0,
    lastUndoLabel: stack[0]?.label ?? null,
    pushUndo,
    popUndo,
    clearUndo,
  };
}
