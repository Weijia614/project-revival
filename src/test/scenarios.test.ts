import { describe, expect, it } from "vitest";
import { RESULTS } from "@/data/results";
import { sampleRuns, scenarioRuns } from "@/lib/scenarios";

describe("Scenario samples", () => {
  it("shows exactly one original sample run for each scenario", () => {
    const runs = RESULTS?.runs ?? [];
    expect(runs).toHaveLength(424);
    const samples = sampleRuns(runs);
    const keys = new Set(runs.map((run) => JSON.stringify([run.family, run.subfamily])));
    expect(samples).toHaveLength(keys.size);
    for (const key of keys) {
      const matches = samples.filter((run) => JSON.stringify([run.family, run.subfamily]) === key);
      expect(matches).toHaveLength(1);
      expect(matches[0]).toBe(runs.find((run) => JSON.stringify([run.family, run.subfamily]) === key));
    }
    expect(runs).toHaveLength(424);
  });

  it("offers every run of the chosen scenario in the picker", () => {
    const runs = RESULTS?.runs ?? [];
    const samples = sampleRuns(runs);
    for (const sample of samples) {
      const siblings = scenarioRuns(runs, sample.family, sample.subfamily);
      expect(siblings[0]).toBe(sample);
      expect(siblings.every((run) => run.family === sample.family && run.subfamily === sample.subfamily)).toBe(true);
    }
    const total = samples.reduce(
      (sum, sample) => sum + scenarioRuns(runs, sample.family, sample.subfamily).length,
      0,
    );
    expect(total).toBe(runs.length);
  });
});