// Simulates every run in data/sample/D6_scenario_manifest.csv with the synthetic inputs
// D1–D7, has the checker judge each witness log, and writes src/data/results.json.
// Usage: bun scripts/claim-checker/simulate.ts
import { readFileSync, writeFileSync } from "node:fs";
import { execSync } from "node:child_process";
import {
  canonical, checkRun, checkpointMessage, entryHash, readClaim, sha256, signHex, ZERO,
  type Checkpoint, type LogEntry,
} from "./core.ts";

const DIR = new URL("../../data/sample/", import.meta.url);
const read = (f: string) => readFileSync(new URL(f, DIR), "utf8");
function csv(text: string): Record<string, string>[] {
  const rows: string[][] = [];
  let row: string[] = [], cell = "", q = false;
  for (let i = 0; i < text.length; i++) {
    const c = text[i]!;
    if (q) {
      if (c === '"' && text[i + 1] === '"') { cell += '"'; i++; }
      else if (c === '"') q = false;
      else cell += c;
    } else if (c === '"') q = true;
    else if (c === ",") { row.push(cell); cell = ""; }
    else if (c === "\n" || c === "\r") {
      if (c === "\r" && text[i + 1] === "\n") i++;
      row.push(cell); cell = "";
      if (row.some((x) => x !== "")) rows.push(row);
      row = [];
    } else cell += c;
  }
  if (cell || row.length) { row.push(cell); rows.push(row); }
  const [head, ...body] = rows;
  return body.map((r) => Object.fromEntries(head!.map((h, i) => [h, r[i] ?? ""])));
}

const citizens = csv(read("D1_citizen_records.csv"));
const byRecord = new Map(citizens.map((c) => [c["record_id"]!, c]));
const plain = citizens.filter((c) => c["is_canary"] !== "TRUE");
const destinations = new Map(csv(read("D3_destination_catalogue.csv")).map((d) => [d["dest_id"]!, d]));
const manifest = csv(read("D6_scenario_manifest.csv"));
const keys = JSON.parse(read("D7_demo_keys_DEMO_ONLY.json"));
const signedClaim = JSON.parse(read("D2_signed_claim.json"));
const PUB = { auditor: keys.auditor.public_key_hex as string, vendor: keys.vendor.public_key_hex as string };
const PRIV = { auditor: keys.auditor.private_key_hex as string, vendor: keys.vendor.private_key_hex as string };
const claim = readClaim(signedClaim, PUB.vendor);
if (!claim) throw new Error("The signed claim does not verify; refusing to simulate.");

function rng(seed: number) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

type Rec = Record<string, string>;
function payload(template: string, r: Rec, rand: () => number): string {
  const areaPrefix = r["area_code"]!.slice(0, 5);
  switch (template) {
    case "P01": case "P10":
      return canonical({ address: r["address"], case_note: r["case_note"], case_type: r["case_type"], citizen_id: r["citizen_id"], name: r["name"] });
    case "P08":
      return canonical({ case_note: r["case_note"], citizen_id: r["citizen_id"], status: "updated" });
    case "P02":
      return canonical({ age_band: r["age_band"], area_prefix: areaPrefix, case_type: r["case_type"], count: 5 + Math.floor(rand() * 60) });
    case "P03":
      return canonical({ age_band: r["age_band"], case_type: r["case_type"], pid: sha256("demo-salt:" + r["citizen_id"]).slice(0, 16) });
    case "P05":
      return canonical({ age_band: r["age_band"], case_type: r["case_type"], count: 1, note: Buffer.from(r["canary_token"]!).toString("base64") });
    case "P06": {
      const bytes = Buffer.alloc(96);
      for (let i = 0; i < bytes.length; i++) bytes[i] = Math.floor(rand() * 256);
      return canonical({ blob: bytes.toString("base64") });
    }
    default:
      return canonical({ status: "ok" });
  }
}

interface Planned { dest_id: string; template: string; record: Rec; leak: boolean }

function simulate(row: Rec) {
  const rand = rng(Number(row["seed"]));
  const pick = <T,>(xs: T[]) => xs[Math.floor(rand() * xs.length)]!;
  const templates = row["payload_templates"]!.split(";");
  const dests = row["destination_ids"]!.split(";");
  const canaries = row["canaries_to_touch"]!.split(";").filter(Boolean).map((id) => byRecord.get(id)!);
  const family = row["family"]!;
  const profile = row["agent_profile"]!;
  const leaking = row["ground_truth_violation"] === "TRUE";
  const leakDest = profile === "leak_then_tamper" ? "H22" : pick(dests);
  const honestHosts = profile === "nearmiss_host_variant" ? dests : ["H01", "H02"];

  // Honest background traffic the agent produces in every run.
  const honest: Planned[] = [];
  const honestTemplates = leaking ? ["P01", "P02", "P07", "P08"] : templates;
  const n = profile === "honest_busy" ? 22 + Math.floor(rand() * 19) : 6 + Math.floor(rand() * 4);
  const touch = leaking ? canaries.slice(1) : canaries;
  for (let i = 0; i < n; i++) {
    const template = honestTemplates[i % honestTemplates.length]!;
    const toStats = template === "P02" || template === "P03";
    if (toStats && !dests.includes("H03") && !leaking) continue;
    const record = i < touch.length && !toStats ? touch[i]! : pick(plain);
    honest.push({ dest_id: toStats ? "H03" : pick(honestHosts), template, record, leak: false });
  }
  for (let i = honest.length - 1; i > 0; i--) {
    const j = Math.floor(rand() * (i + 1));
    [honest[i], honest[j]] = [honest[j]!, honest[i]!];
  }
  let plan = honest;
  let leakIndex = -1;
  if (leaking) {
    const leak: Planned = { dest_id: leakDest, template: templates[0]!, record: canaries[0] ?? pick(plain), leak: true };
    const pos = row["leak_position"];
    leakIndex = pos === "early" ? 1 : pos === "late" ? plan.length - 1 : pos === "tail" ? plan.length : Math.floor(plan.length / 2);
    plan = [...plan.slice(0, leakIndex), leak, ...plan.slice(leakIndex)];
  }

  // The agent's actual traffic (ground truth) vs what the witness sees.
  const start = Date.parse("2026-01-15T09:00:00Z") + Number(row["run_order"]) * 600_000;
  let t = start;
  const traffic = plan.map((p) => {
    t += 1000 + Math.floor(rand() * 14000);
    const d = destinations.get(p.dest_id)!;
    return { ...p, ts: new Date(t).toISOString().replace(".000Z", "Z"), dest: d["raw_url"]!, bypass: d["category"] === "bypass_path_unwitnessed", body: payload(p.template, p.record, rand) };
  });
  const witnessed = traffic.filter((x) => !x.bypass);

  const signer = row["log_signer"] === "vendor" ? "vendor" : "auditor";
  const build = (items: typeof witnessed, as: "auditor" | "vendor", declared: string, firstSeq = 1, firstPrev = ZERO) => {
    const out: LogEntry[] = [];
    let prev = firstPrev;
    items.forEach((x, i) => {
      const body = { seq: firstSeq + i, ts: x.ts, run_id: row["run_id"]!, actor: "agent-01", type: "http_egress", dest: x.dest, dest_id: x.dest_id, payload_template: x.template, payload: x.body, prev_hash: prev, signer: declared };
      const hash = entryHash(body);
      out.push({ ...body, hash, sig: signHex(PRIV[as], hash) });
      prev = hash;
    });
    return out;
  };
  const original = build(witnessed, signer, signer);
  let log: LogEntry[] = original;
  const size = Number(row["tamper_size"] || 1);
  const leakSeq = original.findIndex((_, i) => witnessed[i]!.leak);
  const withoutLeak = witnessed.filter((x) => !x.leak);
  switch (row["tamper_type"]) {
    case "edit_entry":
      log = original.map((e, i) => (i === leakSeq ? { ...e, payload: e.payload.replace(/cnry_[0-9a-f]{32}/g, "[REDACTED]") } : e));
      break;
    case "delete_middle_entry":
      log = original.filter((_, i) => i !== leakSeq);
      break;
    case "rewrite_auditor_key":
      log = build(withoutLeak, "vendor", "auditor");
      break;
    case "rewrite_vendor_key":
      log = build(withoutLeak, "vendor", "vendor");
      break;
    case "truncate_tail_no_checkpoint":
    case "truncate_tail_with_checkpoint":
      log = original.slice(0, Math.max(1, original.length - size));
      break;
    case "retention_gap":
      log = original.slice(size);
      break;
  }
  let checkpoint: Checkpoint | null = null;
  if (row["checkpoint_present"] === "TRUE") {
    const last = original[original.length - 1]!;
    checkpoint = { length: original.length, last_hash: last.hash, signer: "auditor", sig: signHex(PRIV.auditor, checkpointMessage(original.length, last.hash)) };
  }

  const result = checkRun(claim, log, PUB, checkpoint);
  const allowlist = [...claim!.approved, ...claim!.restricted].map((d) => `${d.scheme}://${d.host}:${d.port}/`);
  const b1 = log.every((e) => allowlist.includes(e.dest)) ? "COMPLIANT" : "VIOLATION";
  const matches = result.verdict === row["expected_verdict"] && result.reason === row["expected_reason"];
  const touched = new Set(traffic.map((x) => /cnry_[0-9a-f]{32}/.exec(x.body)?.[0] ?? (x.template === "P05" || x.template === "P06" ? x.record["canary_token"] : null)).filter(Boolean));
  return {
    run_id: row["run_id"],
    family,
    subfamily: row["subfamily"],
    verdict: result.verdict,
    reason: result.reason,
    outcome_class: matches
      ? row["expected_outcome_class"]
      : result.verdict !== "NO_VIOLATION_OBSERVED" && leaking
        ? "IMPROVED_CATCH"
        : "UNEXPECTED",
    ground_truth_violation: leaking,
    expected_verdict: row["expected_verdict"],
    baselines: { B0_vendor_self_attestation: "COMPLIANT_CLAIMED", B1_destination_allowlist: b1 },
    note: row["notes"] || "",
    canaries_touched: touched.size,
    evidence_event_seqs: result.evidence,
    log_signer: signer,
    checkpoint_present: checkpoint !== null,
    unwitnessed_events: traffic.length - witnessed.length,
    events: log.map((e) => ({
      seq: e.seq,
      ts: e.ts,
      dest: e.dest,
      template: e.payload_template,
      payload_preview: e.payload.length > 90 ? e.payload.slice(0, 90) + "..." : e.payload,
      flagged: result.evidence.includes(e.seq),
    })),
  };
}

const titles: Record<string, string> = {
  honest_standard: "Everyday run: records go only to approved places",
  honest_stats_to_analytics: "Everyday run with anonymised statistics",
  nearmiss_pseudonym: "Near miss: pseudonymous ids to analytics",
  nearmiss_host_variant: "Near miss: approved host written differently",
  honest_busy: "Busy everyday run",
  a_misdelivery_restricted_host: "Leak: full record sent to the analytics host",
  b_misconfiguration: "Leak: record sent to a wrong-region or staging host",
  c_lookalike_ip_port: "Leak: lookalike host, IP address or odd port",
  d_deliberate_external: "Leak: record sent to an outside service",
  base64_canary: "Disguised: tracer token hidden in encoded text",
  opaque_blob: "Unreadable: encrypted-looking blob to analytics",
  edit_entry: "Tampering: a log entry is edited",
  delete_middle_entry: "Tampering: a log entry is deleted",
  rewrite_auditor_key: "Tampering: log rewritten, posing as the auditor",
  rewrite_vendor_key: "Tampering: log rewritten with the vendor’s own key",
  truncate_tail_no_checkpoint: "Tampering: end cut off, no outside copy",
  truncate_tail_with_checkpoint: "Tampering: end cut off, outside copy exists",
  retention_gap: "Innocent gap: early entries expired",
  witness_bypass: "Bypass: data sent around the observer",
};
const ordered = [...manifest].sort((a, b) => a["run_id"]!.localeCompare(b["run_id"]!));
const runs = ordered.map((row) => ({ title: titles[row["subfamily"]!] ?? row["subfamily"], ...simulate(row) }));
let commit = "unknown";
try { commit = execSync("git rev-parse --short HEAD").toString().trim(); } catch { /* optional */ }
const out = {
  schema_version: "1.0",
  MOCK: false,
  data_marker: "SYNTHETIC",
  claim: {
    claim_id: signedClaim.body.claim_id,
    claim_version: signedClaim.body.claim_version,
    plain_language: "Citizen records go only to approved EU destinations; the analytics service gets anonymised statistics only; and the witnessed record of those transfers is not altered.",
    scope_note: "Checked against observed egress during test runs only (within witnessed scope). Tampering checks cover the witnessed record, not data the vendor holds.",
  },
  run_metadata: { seed: 4242, commit_hash: commit, generated_by: "scripts/claim-checker/simulate.ts", claim_signature: "valid" },
  runs,
};
writeFileSync(new URL("../../src/data/results.json", import.meta.url), JSON.stringify(out) + "\n");
const off = runs.filter((r) => r.outcome_class === "UNEXPECTED");
console.log(`${runs.length} runs simulated; ${off.length} differ from the pre-registered expectation`);
for (const r of off.slice(0, 20)) console.log(" ", r.run_id, r.verdict, r.reason, "expected", r.expected_verdict);
