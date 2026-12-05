<!-- LOVABLE:BEGIN -->
> [!IMPORTANT]
> This project is connected to [Lovable](https://lovable.dev). Avoid rewriting
> published git history — force pushing, or rebasing/amending/squashing commits
> that are already pushed — as it rewrites history on Lovable's side and the
> user will likely lose their project history.
>
> Commits you push to the connected branch sync back to Lovable and show up in
> the editor, so keep the branch in a working state.

## What Lovable manages

Rules outside this block are the project's own. Change the pieces below in
Lovable, not by hand. With the [Lovable MCP](https://mcp.lovable.dev)
connected, `send_message` asks Lovable to do it; otherwise ask the user to
use the editor.

- **Database.** Do not add or edit `supabase/migrations/` or `drizzle/`.
  Ask Lovable to change the schema.
- **Generated files.** Do not edit a file whose header says it is automatically
  generated.
- **AI gateway.** Keep model calls on Lovable's gateway, and keep
  `LOVABLE_API_KEY` out of browser code.
- **Connectors.** Lovable provides native connectors. `list_connectors` shows
  which are enabled; `add_connector` only returns the dashboard link. When a
  connector is enabled, calls go through the connector gateway and need
  `LOVABLE_API_KEY`. When Lovable does not provide one, users can bring their
  own key and store it in Secrets.
- **Secrets.** Lovable manages them. Do not put secret values in the repo.
<!-- LOVABLE:END -->

## Claim Checker architecture
- Keep the target's pinned TanStack and Tailwind v4 setup; source routing and v3 styling conventions are adapted because the Lovable runtime requires this stack.
- Use six file-based content routes and shared demo/shell/verdict modules; each route retains its page-owner comment so page work stays separate.
- Load team-owned results only through src/data/results.ts as bundled raw text, then validate unknown input; malformed JSON must produce a visible error rather than a broken build or a clean result.
- Compute metrics in src/lib/metrics.ts from verdict, family and ground-truth fields, never outcome_class; the latter is display-only.
- Use local browser storage only for theme and large-text preferences, after hydration; no application services or live data integrations belong in this static demo.
- Generate src/data/results.json offline with `bun run simulate` (scripts/claim-checker, inputs in data/sample); the checker uses node:crypto and must never be imported by app code, so the static app only reads its output.
- Leak reassembly is limited to eight observed requests per restricted destination; integrity validation precedes content checks and checkpoints require a trusted auditor, avoiding cross-host evidence and vendor self-attestation.
- Keep the Scenarios walkthrough's example run chosen by id in src/lib/scenarios.ts (guidedRun); page-level choices about which cases to show there must never change the counts on the Results page.
- Per-scenario accuracy shares the verdict/ground-truth definition in metrics.ts; chart selections link to a sample run through validated route search, keeping aggregate data unchanged.
- Use the uploaded logo as a bundled image, and AnimatedNumber/AnimatedProgress for one-time in-view numeric motion with exact accessible final values and reduced-motion support.
- Keep deployment and synthetic-intake explanations in the shared DeploymentGuide module as presentation-only proposals; never imply that the static simulation deploys cloud gateways, firewalls or evidence stores.
