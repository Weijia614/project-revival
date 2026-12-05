import { describe, expect, it } from "vitest";
import { RESULTS } from "@/data/results";
import { validateResults, safeVerdict } from "@/data/validate";
import { metrics } from "@/lib/metrics";
const validInput = () => JSON.parse(JSON.stringify(RESULTS));
const violationIndex = (data: ReturnType<typeof validInput>) =>
  data.runs.findIndex((run: { verdict: string }) => run.verdict === "VIOLATION");
describe("Fail-closed data rules", () => {
  it("holds real simulated results, not the mock file", () => {
    expect(RESULTS?.MOCK).toBe(false);
  });
  it("keeps all 424 simulated runs and their identities", () => {
    expect(RESULTS?.runs).toHaveLength(424);
    expect(RESULTS?.runs.map((r) => r.run_id)).toEqual(
      expect.arrayContaining(["A0-001", "A1-001", "A5-010", "A6-001"]),
    );
  });
  it("rejects missing data", () => {
    expect(validateResults(null).results).toBeNull();
    expect(validateResults(null).problems.length).toBeGreaterThan(0);
  });
  it("rejects an empty set of runs", () => {
    const data = validInput();
    data.runs = [];
    expect(validateResults(data).results).toBeNull();
  });
  it("rejects duplicate run identities", () => {
    const data = validInput();
    data.runs.push(data.runs[0]);
    expect(validateResults(data).results).toBeNull();
  });
  it("rejects records not marked synthetic", () => {
    const data = validInput();
    data.data_marker = "REAL";
    expect(validateResults(data).results).toBeNull();
  });
  it("rejects malformed event details", () => {
    const data = validInput();
    data.runs[0].events[0].flagged = "false";
    expect(validateResults(data).results).toBeNull();
  });
  it("turns an unknown verdict into Cannot verify and reports it", () => {
    const data = validInput();
    data.runs[0].verdict = "UNKNOWN";
    const v = validateResults(data);
    expect(v.results?.runs[0]?.verdict).toBe("CANNOT_VERIFY");
    expect(v.problems.length).toBeGreaterThan(0);
    expect(safeVerdict("__proto__")).toBe("CANNOT_VERIFY");
  });
  it("does not keep a violation with no supporting evidence", () => {
    const data = validInput();
    const index = violationIndex(data);
    data.runs[index].evidence_event_seqs = [];
    const v = validateResults(data);
    expect(v.results?.runs[index]?.verdict).toBe("CANNOT_VERIFY");
    expect(v.problems.length).toBeGreaterThan(0);
  });
  it("does not keep a verdict with a missing evidence event", () => {
    const data = validInput();
    const index = violationIndex(data);
    data.runs[index].evidence_event_seqs = [999];
    const v = validateResults(data);
    expect(v.results?.runs[index]?.verdict).toBe("CANNOT_VERIFY");
    expect(v.problems.length).toBeGreaterThan(0);
  });
  it("supports optional fields without inventing counts", () => {
    const data = validInput();
    delete data.runs[0].title;
    delete data.runs[0].canaries_touched;
    delete data.runs[0].baselines;
    const v = validateResults(data);
    expect(v.results?.runs[0]?.title).toBe("honest standard");
    expect(v.results?.runs[0]?.canaries_touched).toBeNull();
    expect(v.results?.runs[0]?.baselines).toEqual({});
  });
});
describe("Counts on the supplied scenarios", () => {
  it("reports 0 of 300 everyday runs wrongly flagged", () => {
    const m = metrics(RESULTS?.runs ?? []);
    expect([m.everydayFlagged, m.everyday, m.everydayCannotVerify]).toEqual([0, 300, 0]);
  });
  it("reports 80 of 100 leaks flagged, 10 unknown, and 10 not flagged", () => {
    const m = metrics(RESULTS?.runs ?? []);
    expect([m.leaksFlagged, m.leakRuns, m.leaksCannotVerify, m.leaksNotFlagged]).toEqual([
      80, 100, 10, 10,
    ]);
  });
  it("counts 15 of 18 tampering attempts noticed separately from leak detection", () => {
    const m = metrics(RESULTS?.runs ?? []);
    expect([m.tamperingNoticed, m.tamperRuns, m.leaksFlagged]).toEqual([15, 18, 80]);
  });
  it("reports all 6 innocent record gaps as Cannot verify", () => {
    const m = metrics(RESULTS?.runs ?? []);
    expect([m.gapsReportedCannotVerify, m.gapRuns]).toEqual([6, 6]);
  });
  it("reports 411 of 424 appropriate answers, including uncertainty for unreadable evidence", () => {
    const m = metrics(RESULTS?.runs ?? []);
    expect([m.expectedAnswers, m.totalRuns]).toEqual([411, 424]);
  });
  it("counts all 300 everyday runs as correctly quiet", () => {
    const m = metrics(RESULTS?.runs ?? []);
    expect([m.everydayQuiet, m.everyday]).toEqual([300, 300]);
  });
  it("never uses outcome_class to determine results", () => {
    const runs = RESULTS?.runs ?? [];
    expect(metrics(runs.map((r) => ({ ...r, outcome_class: "ARBITRARY" })))).toEqual(metrics(runs));
  });
  it("counts innocent gaps only among non-violation A5 runs", () => {
    const tamper = RESULTS?.runs.find((r) => r.family === "A5");
    if (!tamper) throw new Error("Missing fixture");
    const m = metrics([{ ...tamper, ground_truth_violation: false, reason: "LOG_GAP" }]);
    expect([m.gapRuns, m.gapsReportedCannotVerify, m.tamperRuns, m.leakRuns]).toEqual([1, 1, 0, 0]);
  });
});
