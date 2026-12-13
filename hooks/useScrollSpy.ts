import { useEffect, useState } from "react";

export type ActiveSection =
  | "overview"
  | "operations"
  | "insights"
  | "library"
  | "summary";

export function useScrollSpy(): { activeSection: ActiveSection } {
  const [activeSection, setActiveSection] =
    useState<ActiveSection>("overview");

  useEffect(() => {
    const sectionIds: ActiveSection[] = [
      "overview",
      "operations",
      "insights",
      "library",
      "summary",
    ];
    const observers: IntersectionObserver[] = [];

    sectionIds.forEach((id) => {
      const node = document.getElementById(id);
      if (!node) return;

      const observer = new IntersectionObserver(
        (entries) => {
          entries.forEach((entry) => {
            if (entry.isIntersecting) {
              setActiveSection(id);
            }
          });
        },
        // rootMargin creates a detection band in the upper-middle of the viewport.
        // This prevents multiple tall sections from triggering simultaneously.
        { rootMargin: "-35% 0px -55% 0px", threshold: 0 }
      );

      observer.observe(node);
      observers.push(observer);
    });

    return () => {
      observers.forEach((observer) => observer.disconnect());
    };
  }, []);

  return { activeSection };
}
