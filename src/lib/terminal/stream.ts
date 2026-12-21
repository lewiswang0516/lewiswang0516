import type { ChatTurn } from "@/lib/rag/prompt";
import type { ChatEvent } from "@/lib/rag/runtime";

/** Parses complete SSE `data:` events out of a buffer, returning the events and the unparsed rest. */
export function parseSseBuffer(buffer: string): { events: ChatEvent[]; rest: string } {
  const parts = buffer.split("\n\n");
  const rest = parts.pop() ?? "";
  const events: ChatEvent[] = [];
  for (const part of parts) {
    const line = part.trim();
    if (!line.startsWith("data:")) continue;
    events.push(JSON.parse(line.slice(5).trim()) as ChatEvent);
  }
  return { events, rest };
}

/** Streams the grounded chat endpoint, calling onEvent for each server event. */
export async function streamChat(
  input: { question: string; history: ChatTurn[] },
  onEvent: (event: ChatEvent) => void,
  signal: AbortSignal,
): Promise<void> {
  const res = await fetch("/api/chat", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(input),
    signal,
  });
  if (res.status === 429) throw new Error("Rate limited. Give it a minute and try again.");
  if (!res.ok || !res.body) throw new Error(`Request failed with status ${res.status}`);

  const reader = res.body.getReader();
  const decoder = new TextDecoder();
  let buffer = "";
  while (true) {
    const { done, value } = await reader.read();
    if (done) break;
    buffer += decoder.decode(value, { stream: true });
    const { events, rest } = parseSseBuffer(buffer);
    buffer = rest;
    for (const event of events) {
      onEvent(event);
      if (event.type === "done") return;
    }
  }
  throw new Error("Incomplete chat response");
}
