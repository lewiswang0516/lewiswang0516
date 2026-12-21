"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { profile } from "@/lib/data";
import type { ChatTurn } from "@/lib/rag/prompt";
import { findCommand, isSlashInput, type Command, type CommandName } from "./commands";
import { streamChat } from "./stream";

export type Entry =
  | { id: string; kind: "prompt"; text: string }
  | {
      id: string;
      kind: "tool";
      name: string;
      arg: string;
      status: "running" | "done" | "error";
      result?: string;
    }
  | { id: string; kind: "output"; command: CommandName }
  | { id: string; kind: "assistant"; text: string; streaming: boolean }
  | { id: string; kind: "notice"; text: string; tone: "dim" | "error" };

export interface BusyState {
  verb: string;
  startedAt: number;
  tokens: number;
}

const THINKING_VERBS = [
  "Pondering",
  "Retrieving",
  "Grounding",
  "Cross-referencing",
  "Recollecting",
  "Synthesizing",
  "Double-checking",
  "Composing",
];

const COMMAND_VERBS = ["Reading", "Fetching", "Unpacking", "Gathering"];

const TOOL_RESULTS: Partial<Record<CommandName, string>> = {
  "year-of-experience": "Read 1 file",
  projects: "Read 4 projects",
  resume: "Saved Lewis-Wang-Resume.pdf",
  contact: "Read 5 fields",
  work: "6 commits on branch career",
  stack: "Found 7 groups",
  whoami: "Read 1 file",
  education: "Read 2 degrees",
  hire: "Permission granted",
  portfolio: "Opening the classic page",
  help: "Listed commands",
};

const OFFLINE_ANSWER =
  "I could not reach the model just now, so I can't answer free-form questions at the moment. " +
  "The slash commands work offline: try `/projects`, `/year-of-experience`, `/work` or `/contact`.";

const sleep = (ms: number, signal: AbortSignal) =>
  new Promise<void>((resolve, reject) => {
    const t = setTimeout(resolve, ms);
    signal.addEventListener("abort", () => {
      clearTimeout(t);
      reject(new DOMException("Aborted", "AbortError"));
    });
  });

const estimateTokens = (text: string) => Math.ceil(text.length / 4);

const pick = <T,>(list: T[]) => list[Math.floor(Math.random() * list.length)];

function downloadResume() {
  const a = document.createElement("a");
  a.href = profile.resume;
  a.download = "Lewis-Wang-Resume.pdf";
  document.body.appendChild(a);
  a.click();
  a.remove();
}

export function useTerminal(options: { onNavigate: (href: string) => void }) {
  const { onNavigate } = options;
  const [entries, setEntries] = useState<Entry[]>([]);
  const [busy, setBusy] = useState<BusyState | null>(null);
  const idRef = useRef(0);
  const abortRef = useRef<AbortController | null>(null);
  const chatHistory = useRef<ChatTurn[]>([]);
  const inputHistory = useRef<string[]>([]);

  const nextId = () => `e${idRef.current++}`;
  const push = useCallback((entry: Entry) => setEntries((prev) => [...prev, entry]), []);
  const patch = useCallback(
    (id: string, update: Partial<Entry>) =>
      setEntries((prev) => prev.map((e) => (e.id === id ? ({ ...e, ...update } as Entry) : e))),
    [],
  );

  // Rotate the spinner verb while the agent works, the way a CLI agent narrates its state.
  useEffect(() => {
    if (!busy) return;
    const pool = busy.verb && COMMAND_VERBS.includes(busy.verb) ? COMMAND_VERBS : THINKING_VERBS;
    const t = setInterval(() => {
      setBusy((b) => (b ? { ...b, verb: pick(pool.filter((v) => v !== b.verb)) } : b));
    }, 2600);
    return () => clearInterval(t);
  }, [busy !== null]); // eslint-disable-line react-hooks/exhaustive-deps

  const interrupt = useCallback(() => {
    if (!abortRef.current) return;
    abortRef.current.abort();
  }, []);

  const finish = useCallback(() => {
    abortRef.current = null;
    setBusy(null);
  }, []);

  const runCommand = useCallback(
    async (command: Command) => {
      if (command.name === "clear") {
        chatHistory.current = [];
        setEntries([]);
        return;
      }

      const controller = new AbortController();
      abortRef.current = controller;
      setBusy({ verb: pick(COMMAND_VERBS), startedAt: Date.now(), tokens: 0 });

      const toolId = nextId();
      push({ id: toolId, kind: "tool", ...command.tool, status: "running" });

      try {
        await sleep(450 + Math.random() * 450, controller.signal);
        if (command.name === "resume") downloadResume();
        patch(toolId, { status: "done", result: TOOL_RESULTS[command.name] });
        push({ id: nextId(), kind: "output", command: command.name });
        if (command.name === "portfolio") {
          await sleep(600, controller.signal);
          onNavigate("/portfolio");
        }
      } catch {
        patch(toolId, { status: "error", result: "Interrupted" });
        push({ id: nextId(), kind: "notice", tone: "error", text: "Interrupted. What should I do instead?" });
      } finally {
        finish();
      }
    },
    [push, patch, finish, onNavigate],
  );

  const ask = useCallback(
    async (question: string) => {
      const controller = new AbortController();
      abortRef.current = controller;
      const startedAt = Date.now();
      setBusy({ verb: pick(THINKING_VERBS), startedAt, tokens: estimateTokens(question) });

      const toolId = nextId();
      const answerId = nextId();
      let toolOpen = false;
      let answer = "";

      const closeTool = (result: string, status: "done" | "error" = "done") => {
        if (!toolOpen) return;
        toolOpen = false;
        patch(toolId, { status, result });
      };

      try {
        await sleep(500, controller.signal);
        toolOpen = true;
        push({ id: toolId, kind: "tool", name: "Search", arg: "knowledge base", status: "running" });

        await streamChat(
          { question, history: chatHistory.current },
          (event) => {
            if (event.type === "citations") {
              const n = event.sources.length;
              closeTool(`Found ${n} ${n === 1 ? "source" : "sources"}: ${event.sources.join(", ")}`);
              return;
            }
            if (event.type === "token") {
              if (!answer) {
                closeTool("Answered from profile facts");
                push({ id: answerId, kind: "assistant", text: "", streaming: true });
              }
              answer += event.text;
              patch(answerId, { text: answer });
              setBusy((b) => (b ? { ...b, tokens: estimateTokens(question) + estimateTokens(answer) } : b));
              return;
            }
            if (event.type === "error") throw new Error(event.message);
          },
          controller.signal,
        );

        patch(answerId, { streaming: false });
        chatHistory.current = [
          ...chatHistory.current,
          { role: "user" as const, content: question },
          { role: "assistant" as const, content: answer },
        ].slice(-8);
      } catch (err) {
        if ((err as Error).name === "AbortError") {
          closeTool("Interrupted", "error");
          if (answer) patch(answerId, { streaming: false });
          push({ id: nextId(), kind: "notice", tone: "error", text: "Interrupted. What should I do instead?" });
        } else {
          closeTool(`Model unavailable: ${(err as Error).message}`, "error");
          if (answer) {
            push({ id: nextId(), kind: "notice", tone: "error", text: "Response incomplete. Please try again." });
            patch(answerId, { streaming: false });
          } else {
            push({ id: answerId, kind: "assistant", text: OFFLINE_ANSWER, streaming: false });
          }
        }
      } finally {
        finish();
      }
    },
    [push, patch, finish],
  );

  const submit = useCallback(
    (raw: string) => {
      const text = raw.trim();
      if (!text || abortRef.current) return false;
      inputHistory.current = [...inputHistory.current.filter((h) => h !== text), text].slice(-50);

      if (isSlashInput(text)) {
        const command = findCommand(text);
        if (command?.name !== "clear") push({ id: nextId(), kind: "prompt", text });
        if (command) {
          void runCommand(command);
        } else {
          push({
            id: nextId(),
            kind: "notice",
            tone: "error",
            text: `Unknown command: ${text}. Type /help to see what I can do.`,
          });
        }
        return true;
      }

      push({ id: nextId(), kind: "prompt", text });
      void ask(text);
      return true;
    },
    [push, runCommand, ask],
  );

  return {
    entries,
    busy,
    submit,
    interrupt,
    inputHistory,
  };
}
