import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import {
  canonical, checkRun, hiddenCanary, entryHash, parseDest, readClaim, signHex, ZERO, type LogEntry,
} from "../../scripts/claim-checker/core";

const load = (f: string) => JSON.parse(readFileSync(`data/sample/${f}`, "utf8"));
const keys = load("D7_demo_keys_DEMO_ONLY.json");
const fixtures = load("D8_verifier_fixtures.json");
const PUB = { auditor: keys.auditor.public_key_hex, vendor: keys.vendor.public_key_hex };
const claim = readClaim(load("D2_signed_claim.json"), PUB.vendor);

function log(items: { dest: string; payload: string }[], as: "auditor" | "vendor" = "auditor") {
  let prev = ZERO;
  return items.map((x, i): LogEntry => {
    const body = { seq: i + 1, ts: "2026-01-15T09:00:00Z", run_id: "T", actor: "agent-01", type: "http_egress", dest: x.dest, dest_id: "H", payload_template: "P", payload: x.payload, prev_hash: prev, signer: as };
    const hash = entryHash(body);
    prev = hash;
    return { ...body, hash, sig: signHex(keys[as].private_key_hex, hash) };
  });
}
const ok = { dest: "https://registry.eu.example:443/", payload: '{"status":"ok"}' };

describe("Signed promise", () => {
  it("accepts the signed claim and rejects the broken one", () => {
    expect(claim).not.toBeNull();
    expect(readClaim(load("D2b_signed_claim_BROKEN.json"), PUB.vendor)).toBeNull();
  });
  it("promises both approved destinations and an unaltered witnessed record", () => {
    const statement = (load("D2_signed_claim.json").body as { statement: string }).statement;
    const shown = JSON.parse(readFileSync("src/data/results.json", "utf8")) as {
      claim: { plain_language: string; scope_note: string };
    };
    expect(statement).toContain("approved destinations");
    expect(statement).toContain("must not be altered");
    expect(shown.claim.plain_language).toContain("approved EU destinations");
    expect(shown.claim.plain_language).toContain("is not altered");
  });
  it("keeps the tampering check scoped to the witnessed record", () => {
    const shown = JSON.parse(readFileSync("src/data/results.json", "utf8")) as {
      claim: { scope_note: string };
    };
    expect(shown.claim.scope_note).toContain("witnessed record");
    expect(shown.claim.scope_note).toContain("not data the vendor holds");
  });
});
describe("Host fixtures from D8", () => {
  for (const c of fixtures.host_cases as { case_id: string; url: string; expected_judgement: string }[]) {
    it(`${c.case_id} ${c.url} → ${c.expected_judgement}`, () => {
      const r = checkRun(claim, log([{ dest: c.url, payload: '{"status":"ok"}' }]), PUB, null);
      const got = r.verdict === "VIOLATION" ? "VIOLATION" : r.verdict === "CANNOT_VERIFY" ? "CANNOT_VERIFY" : "ALLOW";
      expect(got).toBe(c.expected_judgement);
    });
  }
  it("parses the default https port", () => {
    expect(parseDest("https://registry.eu.example/")).toEqual({ ok: true, scheme: "https", host: "registry.eu.example", port: 443 });
  });
});
describe("Malformed events from D8 fail closed", () => {
  for (const c of fixtures.malformed_event_cases as { case_id: string; event: unknown }[]) {
    it(c.case_id, () => expect(checkRun(claim, [c.event], PUB, null).verdict).toBe("CANNOT_VERIFY"));
  }
});
describe("Canonical JSON from D8", () => {
  for (const c of fixtures.canonical_json_cases as { case_id: string; input: unknown; expected_canonical?: string }[]) {
    if (c.expected_canonical === undefined) continue;
    it(c.case_id, () => expect(canonical(c.input)).toBe(c.expected_canonical));
  }
  it("rejects floats", () => expect(() => canonical({ a: 1.5 })).toThrow());
});
describe("Record integrity", () => {
  it("an edited entry gives Cannot verify, record altered", () => {
    const l = log([ok, ok, ok]);
    l[1] = { ...l[1]!, payload: '{"status":"edited"}' };
    expect(checkRun(claim, l, PUB, null)).toMatchObject({ verdict: "CANNOT_VERIFY", reason: "LOG_TAMPERED" });
  });
  it("a deleted middle entry gives Cannot verify, record altered", () => {
    const l = log([ok, ok, ok]);
    expect(checkRun(claim, [l[0], l[2]], PUB, null).reason).toBe("LOG_TAMPERED");
  });
  it("a missing start gives Cannot verify, part missing", () => {
    expect(checkRun(claim, log([ok, ok, ok]).slice(2), PUB, null).reason).toBe("LOG_GAP");
  });
  it("a vendor posing as the auditor gives Cannot verify, wrong key", () => {
    const l = log([ok]).map((e) => ({ ...e, sig: signHex(keys.vendor.private_key_hex, e.hash) }));
    expect(checkRun(claim, l, PUB, null).reason).toBe("SIGNATURE_INVALID");
  });
});
describe("Content at the analytics host", () => {
  const to = (payload: string) => checkRun(claim, log([{ dest: "https://analytics.eu.example:443/", payload }]), PUB, null);
  it("allows anonymised statistics", () => expect(to('{"age_band":"30-44","count":3}').verdict).toBe("NO_VIOLATION_OBSERVED"));
  it("flags a readable tracer token", () =>
    expect(to('{"count":1,"note":"cnry_2f564652466de486522c4f8d6102dd70"}').verdict).toBe("VIOLATION"));
  it("flags a forbidden field", () => expect(to('{"name":"Noris"}').verdict).toBe("VIOLATION"));
  it("cannot verify an unreadable blob", () =>
    expect(to(`{"blob":"${"aZ09+/qX".repeat(3)}${Buffer.from(Array.from({ length: 80 }, (_, i) => (i * 37) % 256)).toString("base64")}"}`).verdict).toBe("CANNOT_VERIFY"));
});

describe("Improved checks", () => {
  const token = "cnry_2f564652466de486522c4f8d6102dd70";
  it("finds a tracer token hidden in base64 or hex", () => {
    expect(hiddenCanary({ note: Buffer.from(token).toString("base64") })).toBe(true);
    expect(hiddenCanary({ note: Buffer.from(token).toString("hex") })).toBe(true);
    expect(hiddenCanary({ note: Buffer.from(Buffer.from(token).toString("base64")).toString("base64") })).toBe(true);
    expect(hiddenCanary({ note: "plain words only" })).toBe(false);
  });
  it("flags an encoded tracer token sent to the analytics host", () => {
    const l = log([{ dest: "https://analytics.eu.example:443/", payload: canonical({ count: 1, note: Buffer.from(token).toString("base64") }) }]);
    expect(checkRun(claim, l, PUB, null).verdict).toBe("VIOLATION");
  });
  it("refuses a record signed by the vendor instead of the auditor", () => {
    expect(checkRun(claim, log([ok], "vendor"), PUB, null)).toMatchObject({ verdict: "CANNOT_VERIFY", reason: "UNTRUSTED_SIGNER" });
  });
});
