/** Citation labels for each KB file in src/content/kb, keyed by file name without .md. */
export const SOURCE_LABELS: Record<string, string> = {
  intro: "About Lewis",
  "career-switch": "Career switch",
  "project-piggy-way": "Project - Piggy Way",
  "project-study-pilot": "Project - Study Pilot",
  "project-uq-ask-anything": "Project - UQ Ask Anything",
  experience: "Work experience",
  "tech-opinions": "How Lewis thinks about technology",
  "ai-practice": "How Lewis works with AI",
  faq: "FAQ",
};

/** Maps an AI Search item key such as "kb/intro.md" to its topic and citation label. */
export function sourceForKey(key: string): { topic: string; source: string } {
  const topic = key.replace(/^.*\//, "").replace(/\.md$/, "");
  return { topic, source: SOURCE_LABELS[topic] ?? topic };
}
