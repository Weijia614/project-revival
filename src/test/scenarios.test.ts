import { describe, expect, it } from "vitest";
import { RESULTS } from "@/data/results";
import { sampleRuns, scenarioDestination, scenarioKey } from "@/lib/scenarios";

describe("Scenario samples", () => {
  it("shows exactly one original sample run for each scenario", () => {
    const runs = RESULTS?.runs ?? [];
    expect(runs).toHaveLength(424);
    const samples = sampleRuns(runs);
    const keys = new Set(runs.map(scenarioKey));
    expect(samples).toHaveLength(keys.size);
    for (const key of keys) {
      const matches = samples.filter((run) => scenarioKey(run) === key);
      expect(matches).toHaveLength(1);
      expect(matches[0]).toBe(runs.find((run) => scenarioKey(run) === key));
    }
    expect(runs).toHaveLength(424);
  });
  it("includes one sample for every observed wrong-place destination without duplicates", () => {
    const runs = RESULTS?.runs ?? [];
    const wrongPlace = runs.filter((run) => run.family === "A1");
    const destinations = new Set(wrongPlace.map(scenarioDestination));
    expect(destinations.size).toBe(23);
    expect(destinations.has(undefined)).toBe(false);
    const samples = sampleRuns(runs).filter((run) => run.family === "A1");
    expect(samples).toHaveLength(23);
    expect(new Set(samples.map(scenarioDestination))).toEqual(destinations);
  });
  it("retains the three different approved-host variants as separate samples", () => {
    const samples = sampleRuns(RESULTS?.runs ?? []).filter((run) => run.subfamily === "nearmiss_host_variant");
    expect(samples).toHaveLength(3);
    expect(new Set(samples.map(scenarioDestination)).size).toBe(3);
  });
});