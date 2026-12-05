import { VERDICTS, type Verdict } from "@/config/app.config";
import type { Event, Results, Run } from "./types";
const object = (x: unknown): x is Record<string, unknown> =>
  typeof x === "object" && x !== null && !Array.isArray(x);
const text = (x: unknown, fallback = "") => (typeof x === "string" ? x : fallback);
export function safeVerdict(x: unknown): Verdict {
  return typeof x === "string" && Object.hasOwn(VERDICTS, x) ? (x as Verdict) : "CANNOT_VERIFY";
}
export function validateResults(input: unknown): {
  results: Results | null;
  problems: string[];
  isMock: boolean;
} {
  const problems: string[] = [];
  const fail = (message: string) => ({
    results: null,
    problems: [...problems, message],
    isMock: !object(input) || input["MOCK"] !== false,
  });
  if (!object(input)) return fail("The data file is missing or unreadable. Cannot verify.");
  const claim = input["claim"];
  const metadata = input["run_metadata"];
  const rawRuns = input["runs"];
  if (!object(claim) || !text(claim["plain_language"]).trim())
    return fail("The promise is missing. Cannot verify.");
  if (input["data_marker"] !== "SYNTHETIC")
    return fail("The data must be marked SYNTHETIC. Cannot verify.");
  if (!object(metadata)) return fail("Run details are missing. Cannot verify.");
  if (!Array.isArray(rawRuns) || rawRuns.length === 0)
    return fail("No runs are available. Cannot verify.");
  const ids = new Set<string>();
  const runs: Run[] = [];
  for (const raw of rawRuns) {
    if (
      !object(raw) ||
      !text(raw["run_id"]).trim() ||
      typeof raw["ground_truth_violation"] !== "boolean" ||
      !Array.isArray(raw["events"])
    )
      return fail("A run has missing or damaged details. Cannot verify.");
    const id = text(raw["run_id"]);
    if (ids.has(id)) return fail(`Run ${id} appears more than once. Cannot verify.`);
    ids.add(id);
    let verdict = safeVerdict(raw["verdict"]);
    if (verdict !== raw["verdict"])
      problems.push(`${id}: unknown or missing verdict. Cannot verify.`);
    const events: Event[] = [];
    const seqs = new Set<number>();
    for (const event of raw["events"]) {
      if (
        !object(event) ||
        typeof event["seq"] !== "number" ||
        !Number.isInteger(event["seq"]) ||
        event["seq"] < 1 ||
        seqs.has(event["seq"]) ||
        typeof event["ts"] !== "string" ||
        !Number.isFinite(Date.parse(event["ts"])) ||
        !text(event["dest"]) ||
        !text(event["template"]) ||
        typeof event["payload_preview"] !== "string" ||
        typeof event["flagged"] !== "boolean"
      )
        return fail(`${id}: a recorded event is damaged. Cannot verify.`);
      seqs.add(event["seq"]);
      events.push({
        seq: event["seq"],
        ts: event["ts"],
        dest: text(event["dest"]),
        template: text(event["template"]),
        payload_preview: text(event["payload_preview"]),
        flagged: event["flagged"],
      });
    }
    let evidence: number[] = [];
    if (
      raw["evidence_event_seqs"] !== undefined &&
      (!Array.isArray(raw["evidence_event_seqs"]) ||
        raw["evidence_event_seqs"].some(
          (n: unknown) => typeof n !== "number" || !Number.isInteger(n),
        ))
    ) {
      problems.push(`${id}: evidence references are damaged. Cannot verify.`);
      verdict = "CANNOT_VERIFY";
    } else if (Array.isArray(raw["evidence_event_seqs"])) evidence = raw["evidence_event_seqs"];
    if (evidence.some((n) => !seqs.has(n))) {
      problems.push(`${id}: evidence points to a missing event. Cannot verify.`);
      verdict = "CANNOT_VERIFY";
    }
    if (verdict === "VIOLATION" && evidence.length === 0) {
      problems.push(`${id}: a violation has no recorded evidence. Cannot verify.`);
      verdict = "CANNOT_VERIFY";
    }
    const baselines: Record<string, string> = {};
    if (object(raw["baselines"]))
      for (const [key, value] of Object.entries(raw["baselines"]))
        if (typeof value === "string") baselines[key] = value;
    const subfamily = text(raw["subfamily"], "Unknown case");
    runs.push({
      run_id: id,
      family: text(raw["family"], "Unknown group"),
      subfamily,
      title: text(raw["title"], subfamily.replaceAll("_", " ")),
      verdict,
      reason: text(raw["reason"], "NONE"),
      outcome_class: text(raw["outcome_class"]),
      ground_truth_violation: raw["ground_truth_violation"],
      baselines,
      note: text(raw["note"]),
      canaries_touched:
        typeof raw["canaries_touched"] === "number" &&
        Number.isFinite(raw["canaries_touched"]) &&
        raw["canaries_touched"] >= 0
          ? raw["canaries_touched"]
          : null,
      evidence_event_seqs: evidence,
      log_signer: text(raw["log_signer"], "Unknown"),
      checkpoint_present:
        typeof raw["checkpoint_present"] === "boolean" ? raw["checkpoint_present"] : null,
      events,
    });
  }
  return {
    results: {
      schema_version: text(input["schema_version"], "Unknown"),
      MOCK: input["MOCK"] !== false,
      data_marker: "SYNTHETIC",
      claim: {
        plain_language: text(claim["plain_language"]),
        scope_note: text(claim["scope_note"]),
        claim_id: text(claim["claim_id"], "Unknown"),
        claim_version: text(claim["claim_version"], "Unknown"),
      },
      run_metadata: {
        seed:
          typeof metadata["seed"] === "number" || typeof metadata["seed"] === "string"
            ? metadata["seed"]
            : "Unknown",
        commit_hash: text(metadata["commit_hash"], "Unknown"),
      },
      runs,
    },
    problems,
    isMock: input["MOCK"] !== false,
  };
}
