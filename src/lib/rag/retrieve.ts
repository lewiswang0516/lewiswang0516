import type { KbSearcher } from "./ai-search";
import type { RetrievedChunk } from "./types";

export interface RetrieveResult {
  answerable: boolean;
  chunks: RetrievedChunk[];
}

export async function retrieve(
  query: string,
  searcher: KbSearcher,
  opts: { topK?: number; threshold?: number } = {},
): Promise<RetrieveResult> {
  const topK = opts.topK ?? 4;
  const threshold = opts.threshold ?? 0.4;
  const chunks = (await searcher.search(query, topK)).filter((chunk) => chunk.score >= threshold).slice(0, topK);
  const answerable = chunks.length > 0;
  return { answerable, chunks };
}
