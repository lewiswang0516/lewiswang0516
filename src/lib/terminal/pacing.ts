import { degrees, projects, roles, skillGroups } from "@/lib/data";
import { COMMANDS, type CommandName } from "./commands";

type PacedCommand = Exclude<CommandName, "clear">;

const stages: Record<PacedCommand, [string, string, string, number]> = {
  projects: ["Thinking", "Reading", "Synthesizing", projects.length],
  work: ["Thinking", "Fetching", "Organizing", roles.length],
  stack: ["Thinking", "Scanning", "Compiling", skillGroups.length],
  resume: ["Locating", "Preparing", "Downloading", 1],
  contact: ["Thinking", "Reading", "Organizing", 5],
  education: ["Thinking", "Reading", "Organizing", degrees.length],
  help: ["Thinking", "Scanning", "Compiling", COMMANDS.length],
  "year-of-experience": ["Thinking", "Reading", "Calculating", 1],
  whoami: ["Thinking", "Reading", "Composing", 1],
  hire: ["Thinking", "Checking", "Preparing", 1],
  portfolio: ["Locating", "Loading", "Opening", 1],
};

export function sleep(ms: number, signal: AbortSignal) {
  return new Promise<void>((resolve, reject) => {
    signal.throwIfAborted();
    const timer = setTimeout(() => {
      signal.removeEventListener("abort", cancel);
      resolve();
    }, ms);
    function cancel() {
      clearTimeout(timer);
      reject(signal.reason);
    }
    signal.addEventListener("abort", cancel, { once: true });
  });
}

export async function playCommand(
  name: PacedCommand,
  signal: AbortSignal,
  emit: (phase: "thinking" | "tool" | "summary" | "output", verb: string, visible: number) => void,
) {
  const [thinking, tool, summary, count] = stages[name];
  emit("thinking", thinking, 0);
  await sleep(600 + Math.random() * 300, signal);
  emit("tool", tool, 0);
  await sleep(900 + Math.random() * 300, signal);
  emit("summary", summary, 0);
  await sleep(400 + Math.random() * 300, signal);
  for (let visible = 1; visible <= count; visible++) {
    if (visible > 1) await sleep(80 + Math.random() * 70, signal);
    emit("output", "", visible);
  }
}
