import ReactMarkdown from "react-markdown";
import type { Entry } from "@/lib/terminal/useTerminal";
import { CommandOutput } from "./command-output";

function Dot({ tone, blink }: { tone: string; blink?: boolean }) {
  return (
    <span className={`w-3 shrink-0 select-none ${tone} ${blink ? "blink" : ""}`} aria-hidden>
      ⏺
    </span>
  );
}

function Gutter({ children, tone = "text-sand-11" }: { children: React.ReactNode; tone?: string }) {
  return (
    <div className={`flex gap-2 pl-5 ${tone}`}>
      <span className="shrink-0 select-none text-sand-10" aria-hidden>
        ⎿
      </span>
      <div className="min-w-0 flex-1">{children}</div>
    </div>
  );
}

export function TerminalEntry({ entry }: { entry: Entry }) {
  switch (entry.kind) {
    case "prompt":
      return (
        <div className="mt-4 flex gap-2 rounded-sm bg-sand-3 px-2 py-0.5 text-sand-11 first:mt-0">
          <span className="select-none" aria-hidden>
            &gt;
          </span>
          <span className="whitespace-pre-wrap break-words text-sand-12">{entry.text}</span>
        </div>
      );
    case "tool": {
      const tone =
        entry.status === "running" ? "text-sand-11" : entry.status === "done" ? "text-green-11" : "text-red-11";
      return (
        <div className="mt-3">
          <div className="flex gap-2">
            <Dot tone={tone} blink={entry.status === "running"} />
            <span>
              <span className="font-semibold">{entry.name}</span>
              {entry.arg ? <span className="text-sand-11">({entry.arg})</span> : null}
            </span>
          </div>
          {entry.result ? (
            <Gutter tone={entry.status === "error" ? "text-red-11" : "text-sand-11"}>{entry.result}</Gutter>
          ) : null}
        </div>
      );
    }
    case "output":
      return (
        <div className="mt-2 pl-5">
          <CommandOutput command={entry.command} visible={entry.visible} />
        </div>
      );
    case "assistant":
      return (
        <div className="mt-3 flex gap-2">
          <Dot tone="text-sand-12" />
          <div className="answer min-w-0 flex-1">
            <ReactMarkdown
              components={{
                a: ({ href, children }) => (
                  <a href={href} target={href?.startsWith("http") ? "_blank" : undefined} rel="noreferrer">
                    {children}
                  </a>
                ),
              }}
            >
              {entry.text}
            </ReactMarkdown>
            {entry.streaming ? <span className="ml-0.5 inline-block h-[1em] w-[0.6em] bg-sand-12 align-text-bottom" /> : null}
          </div>
        </div>
      );
    case "notice":
      return (
        <div className="mt-1">
          <Gutter tone={entry.tone === "error" ? "text-red-11" : "text-sand-11"}>{entry.text}</Gutter>
        </div>
      );
  }
}
