"use client";

import { useEffect, useRef } from "react";
import { useRouter } from "next/navigation";
import { useTerminal } from "@/lib/terminal/useTerminal";
import { profile } from "@/lib/data";
import { TerminalEntry } from "./entry";
import { PromptInput, type PromptInputHandle } from "./prompt-input";
import { Spinner } from "./spinner";

function Welcome() {
  return (
    <section className="flex items-center gap-6 rounded-md border border-orange-8 px-5 py-4">
      <pre aria-hidden className="leading-tight text-orange-11">
        {`▗▖    ▗▖ ▗▖
▐▌    ▐▌ ▐▌
▐▌    ▐▌ ▐▌
▐▙▄▄▖ ▐▙█▟▌`}
      </pre>
      <div>
        <h1 className="font-semibold text-sand-12">{profile.name}</h1>
        <p className="text-sand-11">{profile.role}</p>
        <p className="text-sand-11">{profile.location}</p>
      </div>
    </section>
  );
}

export function Terminal() {
  const router = useRouter();
  const { entries, busy, submit, interrupt, inputHistory } = useTerminal({ onNavigate: router.push });
  const inputRef = useRef<PromptInputHandle>(null);
  const ranDeepLink = useRef(false);

  // Deep links such as /?q=/projects run a command on load, so a recruiter can be sent straight to it.
  useEffect(() => {
    if (ranDeepLink.current) return;
    ranDeepLink.current = true;
    const q = new URLSearchParams(window.location.search).get("q");
    if (q) submit(q);
  }, [submit]);

  useEffect(() => {
    // The prompt is sticky, so scroll the whole document rather than the last entry into view.
    window.scrollTo({ top: document.documentElement.scrollHeight, behavior: "instant" });
  }, [entries, busy]);

  // Esc interrupts from anywhere on the page, not only when the input has focus.
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape" && busy) interrupt();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [busy, interrupt]);

  return (
    <div
      className="mx-auto flex min-h-dvh max-w-[920px] flex-col px-4 py-5 font-mono text-term md:px-8"
      onClick={(e) => {
        if ((e.target as HTMLElement).closest("a,button,textarea,li")) return;
        if (window.getSelection()?.toString()) return;
        inputRef.current?.focus();
      }}
    >
      <noscript>
        <p className="pb-4">
          This terminal needs JavaScript. Visit <a href="/portfolio">the portfolio</a> instead.
        </p>
      </noscript>

      <Welcome />

      <main className="flex-1 py-4" aria-live="polite">
        {entries.map((entry) => (
          <TerminalEntry key={entry.id} entry={entry} />
        ))}
        {busy?.verb ? (
          <div className="mt-3">
            <Spinner busy={busy} />
          </div>
        ) : null}
      </main>

      <div className="sticky bottom-0 bg-sand-1 pb-2 pt-2">
        <PromptInput
          ref={inputRef}
          busy={busy !== null}
          history={inputHistory.current}
          onSubmit={submit}
          onInterrupt={interrupt}
          onClear={() => submit("/clear")}
        />
      </div>
    </div>
  );
}
