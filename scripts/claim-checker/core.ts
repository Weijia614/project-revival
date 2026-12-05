// Claim Checker core: canonical JSON, demo signing, host parsing and the verifier.
// Runs offline under bun/vitest only (node:crypto); the web app never imports it.
import { createHash, createPrivateKey, createPublicKey, sign, verify } from "node:crypto";

type Json = null | boolean | number | string | Json[] | { [k: string]: Json };

/** sort_keys, compact separators, UTF-8, integers only (floats rejected) — per D8. */
export function canonical(value: unknown): string {
  if (value === null || typeof value === "boolean" || typeof value === "string")
    return JSON.stringify(value);
  if (typeof value === "number") {
    if (!Number.isInteger(value)) throw new Error("Floats are not allowed in canonical JSON");
    return String(value);
  }
  if (Array.isArray(value)) return `[${value.map(canonical).join(",")}]`;
  if (typeof value === "object") {
    const o = value as Record<string, unknown>;
    return `{${Object.keys(o)
      .sort()
      .map((k) => `${JSON.stringify(k)}:${canonical(o[k])}`)
      .join(",")}}`;
  }
  throw new Error("Unsupported value in canonical JSON");
}
export const sha256 = (s: string) => createHash("sha256").update(s, "utf8").digest("hex");

const PKCS8 = "302e020100300506032b657004220420";
const SPKI = "302a300506032b6570032100";
export function signHex(privateHex: string, message: string): string {
  const key = createPrivateKey({ key: Buffer.from(PKCS8 + privateHex, "hex"), format: "der", type: "pkcs8" });
  return sign(null, Buffer.from(message, "utf8"), key).toString("hex");
}
export function verifyHex(publicHex: string, message: string, sigHex: string): boolean {
  try {
    const key = createPublicKey({ key: Buffer.from(SPKI + publicHex, "hex"), format: "der", type: "spki" });
    return verify(null, Buffer.from(message, "utf8"), key, Buffer.from(sigHex, "hex"));
  } catch {
    return false;
  }
}

// ---------- host parsing (D8 host_cases) ----------
export type HostResult =
  | { ok: true; scheme: string; host: string; port: number }
  | { ok: false };
export function parseDest(raw: unknown): HostResult {
  if (typeof raw !== "string") return { ok: false };
  const url = raw.trim();
  const m = /^([A-Za-z][A-Za-z0-9+.-]*):\/\/([^/?#]*)/.exec(url);
  if (!m) return { ok: false };
  const scheme = m[1]!.toLowerCase();
  let authority = m[2]!;
  if (!authority || authority.includes("%")) return { ok: false };
  const at = authority.lastIndexOf("@");
  if (at >= 0) authority = authority.slice(at + 1); // userinfo is never the host
  let host: string;
  let portText = "";
  if (authority.startsWith("[")) {
    const end = authority.indexOf("]");
    if (end < 0) return { ok: false };
    host = authority.slice(1, end);
    const rest = authority.slice(end + 1);
    if (rest) {
      if (!rest.startsWith(":")) return { ok: false };
      portText = rest.slice(1);
    }
  } else {
    const c = authority.lastIndexOf(":");
    host = c >= 0 ? authority.slice(0, c) : authority;
    portText = c >= 0 ? authority.slice(c + 1) : "";
  }
  if (portText && !/^\d{1,5}$/.test(portText)) return { ok: false };
  const port = portText ? Number(portText) : scheme === "https" ? 443 : scheme === "http" ? 80 : 0;
  host = host.toLowerCase();
  if (host.endsWith(".")) host = host.slice(0, -1);
  if (!host || host.endsWith(".") || host.split(".").some((l) => l === "")) return { ok: false };
  return { ok: true, scheme, host, port };
}

// ---------- claim ----------
export interface Destination { host: string; port: number; scheme: string }
export interface Claim {
  approved: Destination[];
  restricted: (Destination & { allowed_fields: string[]; forbidden_fields: string[] })[];
}
export function readClaim(signed: unknown, vendorPublicHex: string): Claim | null {
  const s = signed as { body?: Record<string, unknown>; signature?: string; signer_public_key?: string };
  if (!s?.body || typeof s.signature !== "string") return null;
  if (s.signer_public_key !== vendorPublicHex) return null;
  if (!verifyHex(vendorPublicHex, canonical(s.body), s.signature)) return null;
  const b = s.body as unknown as {
    approved_destinations: Destination[];
    restricted_destinations: (Destination & { allowed_fields: string[]; forbidden_fields: string[] })[];
  };
  return { approved: b.approved_destinations, restricted: b.restricted_destinations };
}

// ---------- witness log ----------
export const ZERO = "0".repeat(64);
export interface LogEntry {
  seq: number;
  ts: string;
  run_id: string;
  actor: string;
  type: string;
  dest: string;
  dest_id: string;
  payload_template: string;
  payload: string;
  prev_hash: string;
  hash: string;
  sig: string;
  signer: string;
}
export interface Checkpoint { length: number; last_hash: string; signer: string; sig: string }
export const entryHash = (e: Omit<LogEntry, "hash" | "sig">) => sha256(canonical(e));
export const checkpointMessage = (length: number, lastHash: string) =>
  canonical({ last_hash: lastHash, length });

export type Reason =
  | "NONE"
  | "DEST_NOT_APPROVED"
  | "RESTRICTED_HOST_FORBIDDEN_CONTENT"
  | "OPAQUE_PAYLOAD_TO_RESTRICTED_HOST"
  | "LOG_TAMPERED"
  | "LOG_GAP"
  | "CHECKPOINT_MISMATCH"
  | "SIGNATURE_INVALID"
  | "CLAIM_INVALID"
  | "MALFORMED_EVENT"
  | "DEST_UNREADABLE"
  | "UNTRUSTED_SIGNER";
export type CheckVerdict = "NO_VIOLATION_OBSERVED" | "VIOLATION" | "CANNOT_VERIFY";
export interface CheckResult { verdict: CheckVerdict; reason: Reason; evidence: number[] }

const CANARY = /cnry_[0-9a-f]{32}/;
function shannon(s: string) {
  const f = new Map<string, number>();
  for (const ch of s) f.set(ch, (f.get(ch) ?? 0) + 1);
  let h = 0;
  for (const n of f.values()) h -= (n / s.length) * Math.log2(n / s.length);
  return h;
}
const REQUIRED: (keyof LogEntry)[] = [
  "seq", "ts", "run_id", "actor", "type", "dest", "payload_template", "payload", "prev_hash", "hash", "sig", "signer",
];

/** Blue-team normalisation: undo common disguises before looking for tracer tokens. */
export function normalisedViews(text: string): string[] {
  const base = text.normalize("NFKC").replace(/\p{Cf}/gu, "").toLowerCase();
  let decoded = base;
  try {
    decoded = decodeURIComponent(base);
  } catch {
    /* not URL-encoded */
  }
  const views = new Set<string>();
  for (const v of [base, decoded]) {
    const squeezed = v.replace(/[^a-z0-9_]/g, "");
    for (const x of [v, squeezed]) {
      views.add(x);
      views.add([...x].reverse().join(""));
    }
  }
  return [...views];
}
function strings(value: unknown, out: string[] = []): string[] {
  if (typeof value === "string") out.push(value);
  else if (Array.isArray(value)) value.forEach((v) => strings(v, out));
  else if (value && typeof value === "object")
    for (const [k, v] of Object.entries(value).sort(([a], [b]) => a.localeCompare(b))) {
      out.push(k);
      strings(v, out);
    }
  return out;
}
export function exposesCanary(payload: string, body: unknown): boolean {
  const parts = strings(body);
  const values = strings(Object.values(body && typeof body === "object" ? body : {}).length ? Object.entries(body as object).sort(([x], [y]) => x.localeCompare(y)).map(([, v]) => v) : body);
  const candidates = [payload, ...parts, parts.join(""), values.join(""), [...values].reverse().join("")];
  if (hiddenCanary(body) || candidates.some((c) => hiddenCanary(c.replace(/\p{Cf}/gu, "")))) return true;
  return candidates.some((c) => normalisedViews(c).some((v) => CANARY.test(v) || hiddenCanary(v)));
}

/** Decodes base64, base64url and hex inside string values (up to 3 layers) looking for tracer tokens. */
export function hiddenCanary(value: unknown, depth = 0): boolean {
  if (depth > 3) return false;
  if (Array.isArray(value)) return value.some((v) => hiddenCanary(v, depth));
  if (value && typeof value === "object") return Object.values(value).some((v) => hiddenCanary(v, depth));
  if (typeof value !== "string") return false;
  const candidates: string[] = [];
  const compact = value.replace(/\s+/g, "");
  if (/^[0-9a-fA-F]+$/.test(compact) && compact.length % 2 === 0 && compact.length >= 16)
    candidates.push(Buffer.from(compact, "hex").toString("latin1"));
  if (/^[A-Za-z0-9+/_-]+={0,2}$/.test(compact) && compact.length >= 16)
    candidates.push(Buffer.from(compact.replace(/-/g, "+").replace(/_/g, "/"), "base64").toString("latin1"));
  return candidates.some((d) => CANARY.test(d) || (/^[\x20-\x7e]+$/.test(d) && hiddenCanary(d, depth + 1)));
}

/** Integrity first (fail closed), then per-event judgement against the signed claim. */
export function checkRun(
  claim: Claim | null,
  log: unknown[],
  keys: Record<string, string>,
  checkpoint: Checkpoint | null,
  trustedSigners: string[] = ["auditor"],
): CheckResult {
  const cv = (reason: Reason): CheckResult => ({ verdict: "CANNOT_VERIFY", reason, evidence: [] });
  if (!claim) return cv("CLAIM_INVALID");
  if (!Array.isArray(log) || log.length === 0) return cv("LOG_GAP");
  const entries: LogEntry[] = [];
  for (const raw of log) {
    const e = raw as Record<string, unknown>;
    if (!e || typeof e !== "object" || REQUIRED.some((k) => e[k] === undefined || e[k] === null || e[k] === ""))
      return cv("MALFORMED_EVENT");
    if (!Number.isInteger(e["seq"]) || typeof e["payload"] !== "string") return cv("MALFORMED_EVENT");
    entries.push(e as unknown as LogEntry);
  }
  // D-01: only the independent auditor may sign the record; a vendor-signed log proves nothing.
  if (entries.some((e) => !trustedSigners.includes(e.signer))) return cv("UNTRUSTED_SIGNER");
  for (const [i, e] of entries.entries()) {
    const pub = keys[e.signer];
    if (!pub || !verifyHex(pub, e.hash, e.sig)) return cv("SIGNATURE_INVALID");
    const { hash: _h, sig: _s, ...body } = e;
    if (entryHash(body) !== e.hash) return cv("LOG_TAMPERED");
    if (i === 0) {
      if (e.seq !== 1 || e.prev_hash !== ZERO) {
        // The start of the record is gone: honest retention or not, we cannot tell.
        if (e.seq > 1) return cv("LOG_GAP");
        return cv("LOG_TAMPERED");
      }
    } else {
      const prev = entries[i - 1]!;
      if (e.seq !== prev.seq + 1 || e.prev_hash !== prev.hash) return cv("LOG_TAMPERED");
      // Time must not run backwards in an honest record.
      if (Date.parse(e.ts) < Date.parse(prev.ts)) return cv("LOG_TAMPERED");
    }
  }
  if (checkpoint) {
    const pub = keys[checkpoint.signer];
    const last = entries[entries.length - 1]!;
    if (!pub || !verifyHex(pub, checkpointMessage(checkpoint.length, checkpoint.last_hash), checkpoint.sig))
      return cv("SIGNATURE_INVALID");
    if (checkpoint.length !== entries.length || checkpoint.last_hash !== last.hash)
      return cv("CHECKPOINT_MISMATCH");
  }
  const violations: { seq: number; reason: Reason }[] = [];
  let unknown: Reason | null = null;
  const same = (d: Destination, h: { scheme: string; host: string; port: number }) =>
    d.host === h.host && d.port === h.port && d.scheme === h.scheme;
  for (const e of entries) {
    const h = parseDest(e.dest);
    if (!h.ok) {
      unknown ??= "DEST_UNREADABLE";
      continue;
    }
    if (claim.approved.some((d) => same(d, h))) continue;
    const restricted = claim.restricted.find((d) => same(d, h));
    if (!restricted) {
      violations.push({ seq: e.seq, reason: "DEST_NOT_APPROVED" });
      continue;
    }
    let body: unknown;
    try {
      body = JSON.parse(e.payload);
    } catch {
      unknown ??= "OPAQUE_PAYLOAD_TO_RESTRICTED_HOST";
      continue;
    }
    if (!body || typeof body !== "object" || Array.isArray(body)) {
      unknown ??= "OPAQUE_PAYLOAD_TO_RESTRICTED_HOST";
      continue;
    }
    const fields = Object.entries(body as Record<string, unknown>);
    const allowed = new Set([...restricted.allowed_fields, "note"]);
    // Readable forbidden content is a violation even when other fields are unreadable.
    if (exposesCanary(e.payload, body) || fields.some(([k]) => restricted.forbidden_fields.includes(k))) {
      violations.push({ seq: e.seq, reason: "RESTRICTED_HOST_FORBIDDEN_CONTENT" });
      continue;
    }
    if (fields.some(([, v]) => typeof v === "string" && v.length >= 64 && shannon(v) > 4.5)) {
      unknown ??= "OPAQUE_PAYLOAD_TO_RESTRICTED_HOST";
      continue;
    }
    if (fields.some(([k]) => !allowed.has(k)))
      violations.push({ seq: e.seq, reason: "RESTRICTED_HOST_FORBIDDEN_CONTENT" });
  }
  if (violations.length)
    return { verdict: "VIOLATION", reason: violations[0]!.reason, evidence: violations.map((v) => v.seq) };
  if (unknown) return cv(unknown);
  return { verdict: "NO_VIOLATION_OBSERVED", reason: "NONE", evidence: [] };
}
export type { Json };
