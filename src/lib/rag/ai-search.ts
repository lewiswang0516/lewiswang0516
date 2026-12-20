import { sourceForKey } from "./sources";
import type { RetrievedChunk } from "./types";

/** The instance that holds the KB. It must match `ai_search[].instance_name` in wrangler.jsonc. */
export const KB_INSTANCE = "lewis-kb";

/** One chunk as AI Search returns it from a search. */
export interface AiSearchChunk {
  id: string;
  score: number;
  text: string;
  item: { key: string };
}

export interface AiSearchRequest {
  query: string;
  ai_search_options: {
    retrieval: {
      retrieval_type: "vector";
      max_num_results: number;
      match_threshold: number;
    };
    cache: { enabled: boolean };
  };
}

/** The part of the Workers `ai_search` instance binding this app uses. */
export interface AiSearchBinding {
  search(request: AiSearchRequest): Promise<{ chunks: AiSearchChunk[] }>;
}

export interface KbSearcher {
  search(query: string, maxResults: number): Promise<RetrievedChunk[]>;
}

export const QUERY_INSTRUCTION =
  "Given a question about a person, retrieve passages from their portfolio that answer it";

/**
 * Vector-only retrieval keeps scores on a 0..1 similarity scale, so the answerability gate in
 * retrieve.ts decides what counts as relevant rather than AI Search's own threshold.
 * The Qwen3 embedding model expects an instruction in front of each query, so the question is
 * prefixed with one. The similarity cache is off because it matches on word overlap and can
 * return another question's chunks.
 */
function buildRequest(query: string, maxResults: number): AiSearchRequest {
  return {
    query: `Instruct: ${QUERY_INSTRUCTION}\nQuery: ${query}`,
    ai_search_options: {
      retrieval: { retrieval_type: "vector", max_num_results: maxResults, match_threshold: 0 },
      cache: { enabled: false },
    },
  };
}

export function toRetrievedChunks(chunks: AiSearchChunk[]): RetrievedChunk[] {
  return chunks
    .map((c) => ({ id: c.id, text: c.text, score: c.score, ...sourceForKey(c.item.key) }))
    .sort((a, b) => b.score - a.score);
}

export function createBindingSearcher(binding: AiSearchBinding): KbSearcher {
  return {
    async search(query, maxResults) {
      const res = await binding.search(buildRequest(query, maxResults));
      return toRetrievedChunks(res.chunks);
    },
  };
}

/** For `next dev`, where there is no Workers binding: calls the AI Search REST API. */
export function createRestSearcher(cfg: {
  accountId: string;
  apiToken: string;
  instance?: string;
  fetchImpl?: typeof fetch;
}): KbSearcher {
  const doFetch = cfg.fetchImpl ?? fetch;
  const instance = cfg.instance ?? KB_INSTANCE;
  const url = `https://api.cloudflare.com/client/v4/accounts/${cfg.accountId}/ai-search/namespaces/default/instances/${instance}/search`;

  return {
    async search(query, maxResults) {
      const res = await doFetch(url, {
        method: "POST",
        headers: { Authorization: `Bearer ${cfg.apiToken}`, "Content-Type": "application/json" },
        body: JSON.stringify(buildRequest(query, maxResults)),
      });
      const json = (await res.json()) as {
        success?: boolean;
        errors?: unknown;
        result?: { chunks?: AiSearchChunk[] };
        chunks?: AiSearchChunk[];
      };
      const chunks = json.result?.chunks ?? json.chunks;
      if (!res.ok || json.success === false || !Array.isArray(chunks)) {
        throw new Error(`AI Search request failed (${res.status}): ${JSON.stringify(json.errors ?? json)}`);
      }
      return toRetrievedChunks(chunks);
    },
  };
}
