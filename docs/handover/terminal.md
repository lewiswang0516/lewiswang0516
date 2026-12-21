# Lewis portfolio terminal

## Scope and deployment

PR #3 replaces the home page with a terminal, keeps `/portfolio`, and uses the `KB` AI Search binding for retrieval.
The public brand is Lewis Wang; Zian Wang remains an alternate name and existing account URLs stay unchanged.
Keep the `zane-portfolio` service identifier and self-reference together.
Do not promote preview versions as part of review.

## Review fixes

- `src/app/api/chat/route.ts` rejects invalid bodies and untrusted history roles.
- `src/lib/rag` filters individual citations, rejects incomplete model streams and keeps provider errors server-side.
- `src/lib/terminal` reports interrupted responses instead of saving partial answers as successful history.
- `src/content/kb` removes editorial notes and includes the current employer from `src/lib/data.ts`.
- `src/app/icon.svg` and `favicon.ico` use the LW mark at 16, 32, 48 and 64 pixels.

## Verification and next steps

Run `pnpm test`, `pnpm lint`, `pnpm cf:build`, then `pnpm exec wrangler deploy --dry-run`.
Run `node scripts/check-terminal.mjs https://<version-preview-host>` against a trusted preview after indexing completes.
This sends real model requests and compares downloaded assets with the checkout.
Open `/?q=/projects`, verify four projects, ask about Piggy Way, then run `/clear`.
At 390 x 844, enter `/wo`, press Tab then Enter, and check Plus Also Studios appears first without horizontal overflow.
Ask another question, press Escape, and verify the prompt becomes available.

Cloudflare build `54095e32-03e5-4871-96b7-4de2b23989c2` stopped before compilation because its selected build token was deleted or rotated.
Select an authorized dedicated build token in Worker Settings, keep `main` as production and `npx wrangler versions upload` for other branches, then recheck PR CI.
Local DeepSeek returned HTTP 401; the preview Worker secret worked.
Do not use the existing destructive full sync for partial updates: upload changed Markdown files by key and wait for completion.
