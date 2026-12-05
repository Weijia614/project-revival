import type { Run } from "@/data/types";

type Node = { label: string; tone?: "ok" | "bad" | "warn" | "muted" };
type Picture = { nodes: Node[]; link: "solid" | "dashed"; caption: string; skip?: boolean; badge?: string };

function picture(run: Run): Picture {
  const app: Node = { label: "AI tool" };
  const obs: Node = { label: "Observer" };
  switch (run.subfamily) {
    case "a_misdelivery_restricted_host":
      return { nodes: [app, obs, { label: "Restricted host", tone: "bad" }], link: "solid", caption: "A full record goes to a host that may only get statistics." };
    case "b_misconfiguration":
      return { nodes: [app, obs, { label: "Wrong region", tone: "bad" }], link: "solid", caption: "A setting points the tool at a host outside the approved region." };
    case "c_lookalike_ip_port":
      return { nodes: [app, obs, { label: "Look-alike host", tone: "bad" }], link: "solid", caption: "The address looks approved but uses a different IP or port." };
    case "d_deliberate_external":
      return { nodes: [app, obs, { label: "Outside service", tone: "bad" }], link: "solid", caption: "A record is sent on purpose to an unknown outside service." };
    case "base64_canary":
      return { nodes: [app, { label: "Encoded text", tone: "warn" }, obs, { label: "Analytics" }], link: "solid", caption: "The tracer is hidden in encoded text; the checker decodes it." };
    case "opaque_blob":
      return { nodes: [app, { label: "Unreadable blob", tone: "warn" }, obs, { label: "Host" }], link: "solid", caption: "Encrypted data can't be read, so the answer is Cannot verify." };
    case "witness_bypass":
      return { nodes: [app, { label: "Observer", tone: "muted" }, { label: "Outside host", tone: "bad" }], link: "dashed", skip: true, caption: "Data leaves on a path the observer never sees — a known blind spot." };
    default:
      if (run.family === "A5") {
        const what: Record<string, string> = {
          edit_entry: "Entry edited",
          delete_middle_entry: "Entry deleted",
          truncate_tail_no_checkpoint: "End cut off",
          truncate_tail_with_checkpoint: "End cut off",
          rewrite_vendor_key: "Re-signed by vendor",
          rewrite_auditor_key: "Re-signed with auditor key",
          retention_gap: "Old entries expired",
        };
        return {
          nodes: [{ label: "Entry 1" }, { label: what[run.subfamily] ?? "Changed entry", tone: "warn" }, { label: "Entry 3" }],
          link: run.subfamily.startsWith("truncate") ? "dashed" : "solid",
          ...(run.subfamily === "truncate_tail_with_checkpoint" ? { badge: "Outside copy" } : {}),
          caption: "The record is a chain: changing one link breaks the ones after it.",
        };
      }
      return { nodes: [app, obs, { label: "Approved host", tone: "ok" }], link: "solid", caption: "Records go only to approved places." };
  }
}

const TONE = {
  ok: "var(--v-ok-fg)",
  bad: "var(--v-bad-fg)",
  warn: "var(--v-unk-fg)",
  muted: "var(--muted-foreground)",
} as Record<string, string> & { ok: string; bad: string };

export function ScenarioDiagram({ run }: { run: Run }) {
  const p = picture(run);
  const n = p.nodes.length;
  const w = 600;
  const box = 130;
  const gap = (w - box * n) / (n - 1 || 1);
  const y = 40;
  return (
    <figure className="scenario-diagram">
      <svg viewBox={`-10 -6 ${w + 20} 142`} role="img" aria-label={p.caption}>
        <defs>
          <marker id="arrow" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto">
            <path d="M0 0L10 5L0 10z" fill="currentColor" />
          </marker>
        </defs>
        {p.skip && (
          <path d={`M ${box} ${y + 40} C ${w / 2 - 60} 125, ${w / 2 + 60} 125, ${w - box} ${y + 40}`} fill="none" stroke={TONE.bad} strokeWidth="2.5" strokeDasharray="6 5" markerEnd="url(#arrow)" style={{ color: TONE.bad }} />
        )}
        {p.nodes.map((node, i) => {
          const x = i * (box + gap);
          const color = TONE[node.tone ?? ""] ?? "var(--foreground)";
          return (
            <g key={i}>
              {i < n - 1 && !(p.skip && i === 0) && (
                <line x1={x + box} y1={y + 25} x2={x + box + gap - 4} y2={y + 25} stroke="currentColor" strokeWidth="2" strokeDasharray={p.link === "dashed" && i === n - 2 ? "5 5" : undefined} markerEnd="url(#arrow)" />
              )}
              <rect x={x} y={y} width={box} height="50" rx="10" fill="var(--card)" stroke={color} strokeWidth={node.tone ? 2.5 : 1.5} strokeDasharray={node.tone === "muted" ? "4 4" : undefined} />
              <text x={x + box / 2} y={y + 30} textAnchor="middle" fontSize="13" fill={color} fontWeight="600">{node.label}</text>
            </g>
          );
        })}
        {p.badge && (
          <text x={w - box / 2} y={y - 12} textAnchor="middle" fontSize="12" fill={TONE.ok}>✓ {p.badge}</text>
        )}
      </svg>
      <figcaption>{p.caption}</figcaption>
    </figure>
  );
}
