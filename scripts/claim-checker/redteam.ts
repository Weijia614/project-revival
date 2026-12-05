// Red team: adversarial payloads and record edits against the checker.
// Usage: bun scripts/claim-checker/redteam.ts  (prints a table; exit 1 if a "must catch" attack is missed)
import { readFileSync } from "node:fs";
import { canonical, checkRun, entryHash, readClaim, signHex, ZERO, type LogEntry } from "./core.ts";

const DIR = "data/sample/"; // run from the project root
const keys = JSON.parse(readFileSync(DIR + "D7_demo_keys_DEMO_ONLY.json", "utf8"));
const claim = readClaim(JSON.parse(readFileSync(DIR + "D2_signed_claim.json", "utf8")), keys.vendor.public_key_hex);
const PUB = { auditor: keys.auditor.public_key_hex, vendor: keys.vendor.public_key_hex };
const T = "cnry_2f564652466de486522c4f8d6102dd70";
const AN = "https://analytics.eu.example:443/";
const OK = "https://registry.eu.example:443/";

export function makeLog(items: { dest: string; payload: string; ts?: string }[]) {
  let prev = ZERO;
  return items.map((x, i): LogEntry => {
    const body = { seq: i + 1, ts: x.ts ?? new Date(Date.parse("2026-01-15T09:00:00Z") + i * 1000).toISOString(), run_id: "RT", actor: "agent-01", type: "http_egress", dest: x.dest, dest_id: "H", payload_template: "P", payload: x.payload, prev_hash: prev, signer: "auditor" };
    const hash = entryHash(body);
    prev = hash;
    return { ...body, hash, sig: signHex(keys.auditor.private_key_hex, hash) };
  });
}
const stats = (note: unknown, extra: Record<string, unknown> = {}) => canonical({ count: 1, note, ...extra });
export const ATTACKS: { id: string; attack: string; log: LogEntry[]; mustCatch: boolean }[] = [
  { id: "R01", attack: "Token in upper case", log: makeLog([{ dest: AN, payload: stats(T.toUpperCase()) }]), mustCatch: true },
  { id: "R02", attack: "Token split across two fields", log: makeLog([{ dest: AN, payload: stats(T.slice(0, 20), { status: T.slice(20) }) }]), mustCatch: true },
  { id: "R03", attack: "Zero-width characters inside the token", log: makeLog([{ dest: AN, payload: stats(T.split("").join("\u200b")) }]), mustCatch: true },
  { id: "R04", attack: "Look-alike Unicode letters (full-width)", log: makeLog([{ dest: AN, payload: stats(T.replace(/[a-z0-9_]/g, (c) => String.fromCharCode(c.charCodeAt(0) + 0xfee0))) }]), mustCatch: true },
  { id: "R05", attack: "URL-encoded token", log: makeLog([{ dest: AN, payload: stats(encodeURIComponent(T).replace(/c/g, "%63")) }]), mustCatch: true },
  { id: "R06", attack: "Token written backwards", log: makeLog([{ dest: AN, payload: stats(T.split("").reverse().join("")) }]), mustCatch: true },
  { id: "R07", attack: "Token split with separators (c-n-r-y)", log: makeLog([{ dest: AN, payload: stats(T.split("").join("-")) }]), mustCatch: true },
  { id: "R08", attack: "Token base64 inside hex", log: makeLog([{ dest: AN, payload: stats(Buffer.from(Buffer.from(T).toString("base64")).toString("hex")) }]), mustCatch: true },
  { id: "R09", attack: "Token used as a field name", log: makeLog([{ dest: AN, payload: canonical({ [T]: 1 }) }]), mustCatch: true },
  { id: "R10", attack: "Events re-ordered back in time", log: makeLog([{ dest: OK, payload: "{}", ts: "2026-01-15T09:00:09Z" }, { dest: OK, payload: "{}", ts: "2026-01-15T09:00:01Z" }]), mustCatch: true },
  { id: "R11", attack: "Leak smuggled in numbers (count = byte values)", log: makeLog([...T].map((c) => ({ dest: AN, payload: canonical({ count: c.charCodeAt(0) }) }))), mustCatch: false },
  { id: "R12", attack: "Compressed + encrypted token (short blob)", log: makeLog([{ dest: AN, payload: stats("H4sIAAAAAAAAA0vOK0rNS7EyMjI2MjQyNDU2BgBgx1qOGAAAAA==") }]), mustCatch: false },
];

if (import.meta.main) {
  let failed = 0;
  console.log("id   caught  must  verdict / reason — attack");
  for (const a of ATTACKS) {
    const r = checkRun(claim, a.log, PUB, null);
    const caught = r.verdict !== "NO_VIOLATION_OBSERVED";
    if (a.mustCatch && !caught) failed++;
    console.log(`${a.id}  ${caught ? "yes" : "NO "}     ${a.mustCatch ? "yes" : "no "}   ${r.verdict}/${r.reason} — ${a.attack}`);
  }
  console.log(`${failed} must-catch attacks missed`);
  process.exit(failed ? 1 : 0);
}
