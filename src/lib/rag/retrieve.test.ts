import { describe, it, expect } from "vitest";
import { retrieve } from "./retrieve";
import type { KbSearcher } from "./ai-search";
import type { RetrievedChunk } from "./types";

const chunk = (id: string, score: number): RetrievedChunk => ({ id, topic: id, source: id, text: id, score });
const searcher = (chunks: RetrievedChunk[]): KbSearcher => ({ search: async () => chunks });

describe("retrieve", () => {
  it("returns answerable=true when the top score clears the threshold", async () => {
    const out = await retrieve("q", searcher([chunk("a", 0.8), chunk("b", 0.2)]), { threshold: 0.4 });
    expect(out.answerable).toBe(true);
    expect(out.chunks[0].id).toBe("a");
    expect(out.chunks).toHaveLength(1);
  });

  it("returns answerable=false when nothing clears the threshold", async () => {
    const out = await retrieve("q", searcher([chunk("a", 0.3)]), { threshold: 0.4 });
    expect(out.answerable).toBe(false);
  });

  it("returns answerable=false when nothing is found", async () => {
    const out = await retrieve("q", searcher([]));
    expect(out).toEqual({ answerable: false, chunks: [] });
  });

  it("keeps at most topK chunks", async () => {
    const out = await retrieve("q", searcher([chunk("a", 0.9), chunk("b", 0.8), chunk("c", 0.7)]), { topK: 2 });
    expect(out.chunks.map((c) => c.id)).toEqual(["a", "b"]);
  });
});
