import { describe, it, expect, vi } from "vitest";
import { createBindingSearcher, createRestSearcher, type AiSearchChunk } from "./ai-search";
import { sourceForKey } from "./sources";

const raw: AiSearchChunk[] = [
  { id: "c2", score: 0.5, text: "BFF layer", item: { key: "project-piggy-way.md" } },
  { id: "c1", score: 0.9, text: "I am Lewis", item: { key: "intro.md" } },
];

describe("sourceForKey", () => {
  it("maps a file key to its topic and citation label", () => {
    expect(sourceForKey("intro.md")).toEqual({ topic: "intro", source: "About Lewis" });
    expect(sourceForKey("kb/faq.md")).toEqual({ topic: "faq", source: "FAQ" });
  });

  it("falls back to the topic for unknown files", () => {
    expect(sourceForKey("new-file.md")).toEqual({ topic: "new-file", source: "new-file" });
  });
});

describe("createBindingSearcher", () => {
  it("sends a vector search with the instruction prefix, no threshold and the cache disabled, and sorts by score", async () => {
    const binding = { search: vi.fn(async () => ({ chunks: raw })) };
    const out = await createBindingSearcher(binding).search("who are you", 4);
    expect(binding.search).toHaveBeenCalledWith({
      query:
        "Instruct: Given a question about a person, retrieve passages from their portfolio that answer it\nQuery: who are you",
      ai_search_options: {
        retrieval: { retrieval_type: "vector", max_num_results: 4, match_threshold: 0 },
        cache: { enabled: false },
      },
    });
    expect(out.map((c) => [c.id, c.source])).toEqual([
      ["c1", "About Lewis"],
      ["c2", "Project - Piggy Way"],
    ]);
  });
});

describe("createRestSearcher", () => {
  it("posts to the instance search endpoint and unwraps the result envelope", async () => {
    const fetchImpl = vi.fn(async () => Response.json({ success: true, result: { chunks: raw } }));
    const out = await createRestSearcher({ accountId: "acc", apiToken: "tok", fetchImpl }).search("q", 2);
    const [url, init] = fetchImpl.mock.calls[0] as unknown as [string, RequestInit];
    expect(url).toBe(
      "https://api.cloudflare.com/client/v4/accounts/acc/ai-search/namespaces/default/instances/lewis-kb/search",
    );
    expect(init.headers).toMatchObject({ Authorization: "Bearer tok" });
    expect(JSON.parse(init.body as string)).toEqual({
      query:
        "Instruct: Given a question about a person, retrieve passages from their portfolio that answer it\nQuery: q",
      ai_search_options: {
        retrieval: { retrieval_type: "vector", max_num_results: 2, match_threshold: 0 },
        cache: { enabled: false },
      },
    });
    expect(out[0].id).toBe("c1");
  });

  it("throws with the API errors when the request fails", async () => {
    const fetchImpl = vi.fn(async () =>
      Response.json({ success: false, errors: [{ message: "instance not found" }] }, { status: 404 }),
    );
    await expect(createRestSearcher({ accountId: "a", apiToken: "t", fetchImpl }).search("q", 2)).rejects.toThrow(
      "instance not found",
    );
  });
});
