import { describe, expect, it } from "vitest";
import { RESULTS } from "@/data/results";
import { sampleRuns, scenarioDestination, scenarioKey } from "@/lib/scenarios";

const EVERYDAY_FAMILY = "A0";

describe("Scenario samples", () => {
  it("shows exactly one original sample run for each shown scenario", () => {
    const runs = RESULTS?.runs ?? [];
    expect(runs).toHaveLength(424);
    const shown = runs.filter((run) => ["A5", "A6"].includes(run.family));
    const samples = sampleRuns(runs);
    const keys = new Set(shown.map(scenarioKey));
    expect(samples).toHaveLength(keys.size);
    for (const key of keys) {
      const matches = samples.filter((run) => scenarioKey(run) === key);
      expect(matches).toHaveLength(1);
      expect(matches[0]).toBe(shown.find((run) => scenarioKey(run) === key));
    }
    expect(runs).toHaveLength(424);
  });
  it("leaves everyday, wrong-place and disguised runs out of the scenario browser", () => {
    const samples = sampleRuns(RESULTS?.runs ?? []);
    expect(samples.some((run) => run.family === EVERYDAY_FAMILY)).toBe(false);
    expect(new Set(samples.map((run) => run.family))).toEqual(
      new Set(["A5", "A6"]),
    );
  });
  it("keeps wrong-place destinations available for samples elsewhere", () => {
    const wrongPlace = (RESULTS?.runs ?? []).filter((run) => run.family === "A1");
    expect(new Set(wrongPlace.map(scenarioDestination)).size).toBe(23);
  });
});
