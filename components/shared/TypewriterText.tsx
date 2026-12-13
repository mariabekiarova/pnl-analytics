"use client";

import { useEffect, useRef, useState } from "react";

const MESSAGES = [
  "Detecting profit leaks across your business...",
  "Analyzing revenue, cost drivers, and margin shifts...",
  "Turning raw numbers into actions...",
  "Forecasting your next financial move...",
];

const TYPE_MS   = 42;   // ms per character typed
const DELETE_MS = 16;   // ms per character deleted
const PAUSE_MS  = 2400; // ms to hold the completed message
const GAP_MS    = 320;  // ms between delete-end and next type-start

type Props = {
  className?: string;
};

export default function TypewriterText({ className }: Props) {
  // Initialize with MESSAGES[0] — same value on server and client.
  // This makes the SSR output and the initial client render identical,
  // so React hydration succeeds with no mismatch.
  const [displayed, setDisplayed] = useState(MESSAGES[0]);

  const msgIdx  = useRef(0);
  const charIdx = useRef(MESSAGES[0].length); // start at end of first message
  const phase   = useRef<"pausing" | "deleting" | "typing">("pausing");
  const timer   = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    function tick() {
      const msg = MESSAGES[msgIdx.current];

      if (phase.current === "pausing") {
        phase.current = "deleting";
        timer.current = setTimeout(tick, DELETE_MS);

      } else if (phase.current === "deleting") {
        charIdx.current -= 1;
        setDisplayed(msg.slice(0, charIdx.current));
        if (charIdx.current > 0) {
          timer.current = setTimeout(tick, DELETE_MS);
        } else {
          msgIdx.current = (msgIdx.current + 1) % MESSAGES.length;
          charIdx.current = 0;
          phase.current = "typing";
          timer.current = setTimeout(tick, GAP_MS);
        }

      } else {
        // typing
        const next = MESSAGES[msgIdx.current];
        charIdx.current += 1;
        setDisplayed(next.slice(0, charIdx.current));
        if (charIdx.current < next.length) {
          timer.current = setTimeout(tick, TYPE_MS);
        } else {
          phase.current = "pausing";
          timer.current = setTimeout(tick, PAUSE_MS);
        }
      }
    }

    // Start after a short hold so the user sees the first message intact.
    timer.current = setTimeout(tick, PAUSE_MS);
    return () => {
      if (timer.current) clearTimeout(timer.current);
    };
  }, []);

  return (
    <p className={className}>
      {displayed}
      <span className="typewriter-cursor" aria-hidden="true" />
    </p>
  );
}
