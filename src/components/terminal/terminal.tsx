"use client";

import { useEffect, useRef } from "react";
import { useRouter } from "next/navigation";
import { useTerminal } from "@/lib/terminal/useTerminal";
import { profile, roles } from "@/lib/data";
import { STARTER_QUESTIONS } from "@/lib/rag/prompt";
import { TerminalEntry } from "./entry";
import { PromptInput, type PromptInputHandle } from "./prompt-input";
import { Spinner } from "./spinner";

function Welcome({ onAsk }: { onAsk: (q: string) => void }) {
  const current = roles[0];
  return (
    <section className="rounded-md border border-orange-8 px-4 py-3">
      <p>
        <span className="text-orange-11">◆</span> <span className="font-semibold">zane.sh</span>{" "}
        <span className="text-sand-11">v5.0 · the interactive résumé</span>
      </p>
      <div className="mt-3 grid gap-4 sm:grid-cols-[1fr_1px_1fr]">
        <div>
          <p className="font-semibold text-sand-12">Welcome! I&apos;m {profile.name}.</p>
          <p className="text-sand-11">{profile.role}</p>
          <p className="text-sand-11">{profile.location}</p>
          <pre aria-hidden className="mt-3 hidden leading-tight text-orange-11 sm:block">
            {` ▗▄▄▄▖ ▗▖ ▗▖
   ▗▞▘ ▐▌ ▐▌
 ▗▞▘   ▐▌ ▐▌
 ▐▙▄▄▖ ▐▙█▟▌`}
          </pre>
        </div>
        <div className="hidden bg-orange-7 sm:block" />
        <div className="space-y-3">
          <div>
            <p className="text-orange-11">Tips for getting started</p>
            <p className="text-sand-11">
              Type <span className="text-sand-12">/</span> to see commands, or ask in plain words:
            </p>
            <ul className="text-sand-11">
              {STARTER_QUESTIONS.slice(0, 3).map((q) => (
                <li key={q} className="flex gap-2">
                  <span aria-hidden>·</span>
                  <button
                    type="button"
                    onClick={() => onAsk(q)}
                    className="text-left text-sand-12 underline-offset-4 hover:text-orange-11 hover:underline"
                  >
                    {q}
                  </button>
                </li>
              ))}
            </ul>
          </div>
          <div>
            <p className="text-orange-11">Recent activity</p>
            <p className="text-sand-11">
              Joined <span className="text-sand-12">{current.company}</span> as {current.role} ({current.period})
            </p>
          </div>
        </div>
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

      <Welcome onAsk={submit} />

      <main className="flex-1 py-4" aria-live="polite">
        {entries.map((entry) => (
          <TerminalEntry key={entry.id} entry={entry} />
        ))}
        {busy ? (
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
        <div className="mt-3 flex flex-wrap justify-between gap-x-4 text-sand-10">
          <span>
            <span className="text-green-11">●</span> {profile.availability.toLowerCase()}
          </span>
          <span>
            ~/zane-wang <span className="text-sand-11">(main)</span> ·{" "}
            <a href="/portfolio" className="underline-offset-4 hover:text-sand-12 hover:underline">
              classic view
            </a>
          </span>
        </div>
      </div>
    </div>
  );
}
