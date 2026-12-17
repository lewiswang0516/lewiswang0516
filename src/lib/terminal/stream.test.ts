import { describe, expect, it } from "vitest";
import { parseSseBuffer } from "./stream";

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
