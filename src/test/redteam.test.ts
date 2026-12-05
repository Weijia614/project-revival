import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { checkRun, readClaim } from "../../scripts/claim-checker/core";
import { ATTACKS } from "../../scripts/claim-checker/redteam";

const keys = JSON.parse(readFileSync("data/sample/D7_demo_keys_DEMO_ONLY.json", "utf8"));
const claim = readClaim(JSON.parse(readFileSync("data/sample/D2_signed_claim.json", "utf8")), keys.vendor.public_key_hex);
const PUB = { auditor: keys.auditor.public_key_hex, vendor: keys.vendor.public_key_hex };

describe("Red-team attacks the checker must catch", () => {
  for (const a of ATTACKS.filter((x) => x.mustCatch)) {
    it(`${a.id} ${a.attack}`, () => expect(checkRun(claim, a.log, PUB, null).verdict).not.toBe("NO_VIOLATION_OBSERVED"));
  }
});
describe("Known residual blind spots stay documented", () => {
  for (const a of ATTACKS.filter((x) => !x.mustCatch)) {
    it(`${a.id} ${a.attack} is still missed`, () => expect(checkRun(claim, a.log, PUB, null).verdict).toBe("NO_VIOLATION_OBSERVED"));
  }
});
