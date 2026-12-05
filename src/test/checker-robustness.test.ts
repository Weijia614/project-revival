import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { canonical, checkRun, checkpointMessage, entryHash, readClaim, signHex, type LogEntry } from "../../scripts/claim-checker/core";
import { makeLog } from "../../scripts/claim-checker/redteam";

const keys = JSON.parse(readFileSync("data/sample/D7_demo_keys_DEMO_ONLY.json", "utf8"));
const pub = { auditor: keys.auditor.public_key_hex, vendor: keys.vendor.public_key_hex };
const claim = readClaim(JSON.parse(readFileSync("data/sample/D2_signed_claim.json", "utf8")), pub.vendor);
const token = "cnry_2f564652466de486522c4f8d6102dd70";
const analytics = "https://analytics.eu.example:443/";
const approved = "https://registry.eu.example:443/";
const to = (body: unknown) => makeLog([{ dest: analytics, payload: canonical(body) }]);
const check = (log: unknown[]) => checkRun(claim, log, pub, null);
function resign(entry: LogEntry, changes: Partial<LogEntry>) {
  const { hash: _hash, sig: _sig, ...body } = { ...entry, ...changes };
  const hash = entryHash(body);
  return { ...body, hash, sig: signHex(keys.auditor.private_key_hex, hash) };
}

describe("Additional leak attacks", () => {
  it("detects forbidden fields nested under an allowed field", () => {
    expect(check(to({ count: 1, note: { citizen_id: "FICTIONAL-001" } })).verdict).toBe("VIOLATION");
  });
  it("detects a token split across requests to the same restricted destination", () => {
    const log = makeLog([token.slice(0, 19), token.slice(19)].map(note => ({ dest: analytics, payload: canonical({ note }) })));
    expect(check(log)).toMatchObject({ verdict: "VIOLATION", evidence: [1, 2] });
  });
  it("does not join data from an approved destination into a restricted leak", () => {
    const log = makeLog([{ dest: approved, payload: canonical({ note: token.slice(0, 19) }) }, { dest: analytics, payload: canonical({ note: token.slice(19) }) }]);
    expect(check(log).verdict).toBe("NO_VIOLATION_OBSERVED");
  });
  it("normalises uppercase tokens after decoding base64", () => {
    expect(check(to({ note: Buffer.from(token.toUpperCase()).toString("base64") })).verdict).toBe("VIOLATION");
  });
  it("detects an encoded token embedded in readable text", () => {
    expect(check(to({ note: `reference: ${Buffer.from(token).toString("base64")} end` })).verdict).toBe("VIOLATION");
  });
  it("decodes repeated percent encoding", () => {
    expect(check(to({ note: token.replace("c", "%252563") })).verdict).toBe("VIOLATION");
  });
  it("fails closed for a nested opaque payload", () => {
    const blob = Buffer.from(Array.from({ length: 96 }, (_, i) => (i * 37) % 256)).toString("base64");
    expect(check(to({ note: { blob } })).verdict).toBe("CANNOT_VERIFY");
  });
});

describe("Additional integrity attacks", () => {
  it("defaults to Cannot verify when the promise is missing", () => {
    expect(checkRun(null, makeLog([{ dest: approved, payload: "{}" }]), pub, null)).toMatchObject({ verdict: "CANNOT_VERIFY", reason: "CLAIM_INVALID" });
  });
  it("defaults to Cannot verify when the restricted message is unreadable", () => {
    expect(check(makeLog([{ dest: analytics, payload: "not-json" }]))).toMatchObject({ verdict: "CANNOT_VERIFY", reason: "OPAQUE_PAYLOAD_TO_RESTRICTED_HOST" });
  });
  it("refuses a malformed signed promise rather than throwing", () => {
    expect(readClaim({ body: { float: 1.5 }, signature: "invalid", signer_public_key: pub.vendor }, pub.vendor)).toBeNull();
    const body = { approved_destinations: null, restricted_destinations: [] };
    expect(readClaim({ body, signature: signHex(keys.vendor.private_key_hex, canonical(body)), signer_public_key: pub.vendor }, pub.vendor)).toBeNull();
  });
  it("keeps a long honest run quiet with correctly formed timestamps", () => {
    expect(check(makeLog(Array.from({ length: 40 }, () => ({ dest: analytics, payload: canonical({ count: 3 }) })))).verdict).toBe("NO_VIOLATION_OBSERVED");
  });
  it("detects a cut-off ending when a trusted outside checkpoint exists", () => {
    const log = makeLog([{ dest: approved, payload: "{}" }, { dest: approved, payload: "{}" }]);
    const last = log[1];
    if (!last) throw new Error("Missing fixture");
    const checkpoint = { length: 2, last_hash: last.hash, signer: "auditor", sig: signHex(keys.auditor.private_key_hex, checkpointMessage(2, last.hash)) };
    expect(checkRun(claim, log.slice(0, 1), pub, checkpoint).reason).toBe("CHECKPOINT_MISMATCH");
    expect(check(log.slice(0, 1)).verdict).toBe("NO_VIOLATION_OBSERVED");
  });
  it("rejects signed entries spliced from different runs", () => {
    const log = makeLog([{ dest: approved, payload: "{}" }, { dest: approved, payload: "{}" }]);
    const second = log[1];
    if (!second) throw new Error("Missing fixture");
    log[1] = resign(second, { run_id: "OTHER" });
    expect(check(log).reason).toBe("LOG_TAMPERED");
  });
  it("rejects an invalid signed timestamp", () => {
    const entry = makeLog([{ dest: approved, payload: "{}" }])[0];
    if (!entry) throw new Error("Missing fixture");
    expect(check([resign(entry, { ts: "not-a-date" })]).reason).toBe("MALFORMED_EVENT");
  });
  it("does not trust a vendor-signed outside checkpoint", () => {
    const log = makeLog([{ dest: approved, payload: "{}" }]);
    const last = log[0];
    if (!last) throw new Error("Missing fixture");
    const checkpoint = { length: 1, last_hash: last.hash, signer: "vendor", sig: signHex(keys.vendor.private_key_hex, checkpointMessage(1, last.hash)) };
    expect(checkRun(claim, log, pub, checkpoint).reason).toBe("UNTRUSTED_SIGNER");
  });
  it("returns Cannot verify rather than throwing on malformed typed fields", () => {
    const entry = makeLog([{ dest: approved, payload: "{}" }])[0];
    if (!entry) throw new Error("Missing fixture");
    expect(check([{ ...entry, actor: 1.5 }]).reason).toBe("MALFORMED_EVENT");
  });
  it("rejects backslash authority confusion", () => {
    expect(check(makeLog([{ dest: "https://evil.example\\@registry.eu.example/", payload: "{}" }])).verdict).toBe("CANNOT_VERIFY");
  });
});