"use client";

import { useEffect, useState } from "react";
import type { BusyState } from "@/lib/terminal/useTerminal";

const FRAMES = ["·", "✢", "✳", "✶", "✻", "✽", "✻", "✶", "✳", "✢"];

export function Spinner({ busy }: { busy: BusyState }) {
  const [frame, setFrame] = useState(0);
  const [now, setNow] = useState(() => Date.now());

  useEffect(() => {
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const glyph = reduce ? null : setInterval(() => setFrame((f) => (f + 1) % FRAMES.length), 120);
    const clock = setInterval(() => setNow(Date.now()), 1000);
    return () => {
      if (glyph) clearInterval(glyph);
      clearInterval(clock);
    };
  }, []);

  const seconds = Math.max(0, Math.floor((now - busy.startedAt) / 1000));

  return (
    <div className="flex gap-2 py-1" role="status" aria-live="polite">
      <span className="w-3 shrink-0 text-orange-11" aria-hidden>
        {FRAMES[frame]}
      </span>
      <span>
        <span className="shimmer font-semibold">{busy.verb}…</span>{" "}
        <span className="text-sand-11">
          ({seconds}s{busy.tokens > 0 ? ` · ↓ ${busy.tokens} tokens` : ""} ·{" "}
          <span className="font-semibold">esc</span> to interrupt)
        </span>
      </span>
    </div>
  );
}
