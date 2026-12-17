/**
 * Uploads every markdown file in src/content/kb to the AI Search instance and removes items
 * that no longer exist locally. AI Search chunks, embeds and indexes the files itself.
 *
 * Needs CF_ACCOUNT_ID and CF_AI_SEARCH_TOKEN (an account token with AI Search:Edit and Run).
 */
import { readFileSync, readdirSync } from "node:fs";
import path from "node:path";
import { KB_INSTANCE } from "../src/lib/rag/ai-search";

const KB_DIR = path.join(process.cwd(), "src/content/kb");

interface Item {
  id: string;
  key: string;
}

interface Envelope<T> {
  success?: boolean;
  errors?: unknown;
  result?: T;
  result_info?: { total_count?: number };
}

const accountId = process.env.CF_ACCOUNT_ID;
const apiToken = process.env.CF_AI_SEARCH_TOKEN;
const instance = process.env.AI_SEARCH_INSTANCE ?? KB_INSTANCE;
if (!accountId || !apiToken) {
  throw new Error("CF_ACCOUNT_ID and CF_AI_SEARCH_TOKEN must be set (see .env.local.example)");
}

const base = `https://api.cloudflare.com/client/v4/accounts/${accountId}/ai-search/namespaces/default/instances/${instance}/items`;
const auth = { Authorization: `Bearer ${apiToken}` };

async function call<T>(url: string, init: RequestInit = {}): Promise<Envelope<T>> {
  const res = await fetch(url, { ...init, headers: { ...auth, ...init.headers } });
  const text = await res.text();
  const json = (text ? JSON.parse(text) : {}) as Envelope<T>;
  if (!res.ok || json.success === false) {
    throw new Error(`${init.method ?? "GET"} ${url} failed (${res.status}): ${JSON.stringify(json.errors ?? json)}`);
  }
  return json;
}

async function listItems(): Promise<Item[]> {
  const items: Item[] = [];
  for (let page = 1; ; page++) {
    const json = await call<Item[]>(`${base}?per_page=50&page=${page}`);
    const batch = json.result ?? [];
    items.push(...batch);
    if (batch.length < 50) return items;
  }
}

async function main() {
  const files = readdirSync(KB_DIR).filter((f) => f.endsWith(".md")).sort();
  const remote = await listItems();

  // Replace each file by deleting its old item first, so re-running the script is safe.
  for (const file of files) {
    for (const old of remote.filter((i) => i.key === file)) {
      await call(`${base}/${old.id}`, { method: "DELETE" });
    }
    const form = new FormData();
    form.append("file", new Blob([readFileSync(path.join(KB_DIR, file))], { type: "text/markdown" }), file);
    await call(base, { method: "POST", body: form });
    console.log(`uploaded ${file}`);
  }

  const stale = remote.filter((i) => !files.includes(i.key));
  for (const item of stale) {
    await call(`${base}/${item.id}`, { method: "DELETE" });
    console.log(`removed ${item.key}`);
  }

  console.log(
    `Synced ${files.length} files to AI Search instance "${instance}" and removed ${stale.length} stale items. ` +
      "Indexing runs in the background; check its status in the dashboard.",
  );
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
