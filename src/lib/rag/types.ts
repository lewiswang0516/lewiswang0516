export interface RetrievedChunk {
  id: string;
  /** The KB file the chunk came from, without the .md extension. */
  topic: string;
  /** A readable label for the topic, shown as a citation. */
  source: string;
  text: string;
  score: number;
}
