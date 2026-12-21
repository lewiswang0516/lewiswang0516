import { describe, expect, it, vi } from "vitest";
import { parseSseBuffer, streamChat } from "./stream";

describe("parseSseBuffer", () => {
  it("parses complete events and keeps the partial tail", () => {
    const buffer =
      'data: {"type":"citations","sources":["intro"]}\n\n' +
      'data: {"type":"token","text":"Hi"}\n\n' +
      'data: {"type":"tok';
    const { events, rest } = parseSseBuffer(buffer);
    expect(events).toEqual([
      { type: "citations", sources: ["intro"] },
      { type: "token", text: "Hi" },
    ]);
    expect(rest).toBe('data: {"type":"tok');
  });

  it("skips blocks that are not data lines", () => {
    expect(parseSseBuffer(": ping\n\n").events).toEqual([]);
  });
});

it("rejects a disconnected stream before done", async () => {
  vi.stubGlobal("fetch", async () => new Response('data: {"type":"token","text":"partial"}\n\n'));
  try {
    await expect(streamChat({ question: "test", history: [] }, vi.fn(), new AbortController().signal)).rejects.toThrow();
  } finally {
    vi.unstubAllGlobals();
  }
});
