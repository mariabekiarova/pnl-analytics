"use client";

import { useEffect, useState, type ReactNode } from "react";
import {
  DndContext,
  closestCenter,
  KeyboardSensor,
  PointerSensor,
  useSensor,
  useSensors,
  type DragEndEvent,
} from "@dnd-kit/core";
import {
  arrayMove,
  SortableContext,
  sortableKeyboardCoordinates,
  useSortable,
  rectSortingStrategy,
} from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import { motion } from "framer-motion";

const STORAGE_KEY = "dashboard-widget-order";

function GripIcon() {
  return (
    <svg width="14" height="14" viewBox="0 0 14 14" fill="currentColor" aria-hidden="true">
      <circle cx="4" cy="4" r="1.2" />
      <circle cx="4" cy="8" r="1.2" />
      <circle cx="4" cy="12" r="1.2" />
      <circle cx="9" cy="4" r="1.2" />
      <circle cx="9" cy="8" r="1.2" />
      <circle cx="9" cy="12" r="1.2" />
    </svg>
  );
}

function SortableItem({ id, children }: { id: string; children: ReactNode }) {
  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({ id });

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
    position: "relative" as const,
    zIndex: isDragging ? 10 : undefined,
    opacity: isDragging ? 0.8 : 1,
  };

  return (
    <div ref={setNodeRef} style={style}>
      <motion.div
        initial={{ opacity: 0 }}
        whileHover={{ opacity: 1 }}
        style={{
          position: "absolute",
          top: "8px",
          right: "8px",
          zIndex: 20,
          cursor: "grab",
          color: "var(--muted-foreground)",
          padding: "4px",
          borderRadius: "4px",
          lineHeight: 0,
        }}
        {...attributes}
        {...listeners}
        aria-label="Drag to reorder widget"
      >
        <GripIcon />
      </motion.div>
      {children}
    </div>
  );
}

type Props = {
  ids: string[];
  children: ReactNode[];
  storageKey?: string;
};

export default function DraggableGrid({ ids: initialIds, children, storageKey = STORAGE_KEY }: Props) {
  const [ids, setIds] = useState<string[]>(initialIds);

  useEffect(() => {
    const saved = localStorage.getItem(storageKey);
    if (!saved) return;
    try {
      const parsed: unknown = JSON.parse(saved);
      if (
        Array.isArray(parsed) &&
        parsed.every((x) => typeof x === "string") &&
        parsed.length === initialIds.length &&
        initialIds.every((id) => (parsed as string[]).includes(id))
      ) {
        setIds(parsed as string[]);
      }
    } catch {
      // corrupted storage — ignore
    }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const sensors = useSensors(
    useSensor(PointerSensor),
    useSensor(KeyboardSensor, { coordinateGetter: sortableKeyboardCoordinates })
  );

  function handleDragEnd(event: DragEndEvent) {
    const { active, over } = event;
    if (!over || active.id === over.id) return;

    setIds((prev) => {
      const oldIndex = prev.indexOf(String(active.id));
      const newIndex = prev.indexOf(String(over.id));
      const next = arrayMove(prev, oldIndex, newIndex);
      localStorage.setItem(storageKey, JSON.stringify(next));
      return next;
    });
  }

  const childMap = new Map<string, ReactNode>(
    initialIds.map((id, i) => [id, children[i]])
  );

  return (
    <DndContext sensors={sensors} collisionDetection={closestCenter} onDragEnd={handleDragEnd}>
      <SortableContext items={ids} strategy={rectSortingStrategy}>
        <div
          style={{
            display: "grid",
            gridTemplateColumns: "repeat(auto-fill, minmax(280px, 1fr))",
            gap: "16px",
          }}
          className="md:grid-cols-2 lg:grid-cols-3"
        >
          {ids.map((id) => (
            <SortableItem key={id} id={id}>
              {childMap.get(id)}
            </SortableItem>
          ))}
        </div>
      </SortableContext>
    </DndContext>
  );
}
