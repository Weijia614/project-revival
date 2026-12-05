import { describe, expect, it } from "vitest";
import { RESULTS } from "@/data/results";
import { guidedRun, sampleRuns, scenarioKey } from "@/lib/scenarios";

const runs = RESULTS?.runs ?? [];
const samples = sampleRuns(runs);

describe("Scenario samples", () => {
  it("shows one run for each of the 19 scenario types", () => {
    expect(samples).toHaveLength(19);
    expect(new Set(samples.map(scenarioKey)).size).toBe(19);
    expect(new Set(runs.map(scenarioKey)).size).toBe(19);
  });

  it("includes every scenario family", () => {
    expect(new Set(samples.map((run) => run.family))).toEqual(
      new Set(["A0", "A1", "A4", "A5", "A6"]),
    );
  });

  it("uses the first run from each scenario type", () => {
    for (const sample of samples) {
      const first = runs.find((run) => scenarioKey(run) === scenarioKey(sample));
      expect(sample.run_id).toBe(first?.run_id);
    }
  });

  it("opens on the representative restricted-host leak", () => {
    expect(guidedRun(samples)?.run_id).toBe("A1-001");
  });

  it("keeps all 424 runs in the full results", () => {
    expect(runs).toHaveLength(424);
  });
});
