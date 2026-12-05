# Claim Checker: app shell

A small, static React demo shell. No server, no login, no live API calls, works offline.
All data is fictional. Stack: React, TypeScript, Vite, Tailwind CSS, React Router (hash routing).

## Run it

```bash
npm install
npm run dev        # http://localhost:8080
npm run build      # outputs dist/ (static; open dist/index.html or host anywhere)
npm run check      # data check + wording check
```

## Where things live (so four people do not collide)

| Path                                                                                       | Owner                                             | What                                         |
| ------------------------------------------------------------------------------------------ | ------------------------------------------------- | -------------------------------------------- |
| `src/pages/overview`, `how-it-works`, `about`                                              | P4                                                | Story pages                                  |
| `src/pages/scenarios`                                                                      | P1                                                | Pick a run, see evidence                     |
| `src/pages/results`                                                                        | P3                                                | Counts and tables                            |
| `src/pages/trust-limits`                                                                   | P2                                                | Who must be trusted, what it cannot catch    |
| `src/config/app.config.ts`                                                                 | P4                                                | Names, verdict wording, open decisions       |
| `src/data/results.json`                                                                    | P3                                                | The data file (mock now, real at the freeze) |
| `src/components/**`, `src/lib/**`, `src/routes.tsx`, `tailwind.config.js`, `src/index.css` | **Shared. Do not edit without telling the team.** |                                              |

Each page is its own folder, and pages are already registered in `src/routes.tsx`, so nobody needs to edit a shared file to add content.

## Rules that matter

1. **Wording.** Never write that the vendor is compliant, secure or verified. The badge reads "No violation observed (within witnessed scope)". `npm run check:wording` enforces this.
2. **Fail closed.** Missing or malformed data shows an error, never a clean result. Unknown verdicts display as "Cannot verify".
3. **No invented numbers.** Pages show counts ("x of n") and the words "on our scenarios". Use `ToConfirm` for anything undecided.
4. **No secrets in this repo.** No API keys, team codes or coupon codes, ever. See `.env.example`.
5. **Synthetic only.** The banner stays on every page.

## Swapping in real results (at the freeze)

1. Replace `src/data/results.json` with the real file (same schema: `docs/DATA_CONTRACT.md`).
2. Remove `"MOCK": true` only when the file is real checker output.
3. `npm run check:data`, then `npm run build`.
4. Tag the commit as the known-good build and record the fallback video.

## Working with Lovable and GitHub

See `docs/LOVABLE_AND_GITHUB.md`.
