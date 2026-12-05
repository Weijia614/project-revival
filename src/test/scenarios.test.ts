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
  it("shows one everyday sample for each approved-host combination actually used", () => {
    const runs = RESULTS?.runs ?? [];
    const everyday = runs.filter((run) => run.family === "A0" && run.subfamily !== "nearmiss_host_variant");
    const combinations = new Set(everyday.map(scenarioDestination));
    expect([...combinations].sort()).toEqual([
      "analytics + case",
      "analytics + case + registry",
      "analytics + registry",
      "case + registry",
    ]);
    const pairs = new Set(everyday.map((run) => `${run.subfamily}|${scenarioDestination(run)}`));
    const samples = sampleRuns(runs).filter(
      (run) => run.family === "A0" && run.subfamily !== "nearmiss_host_variant",
    );
    expect(samples).toHaveLength(pairs.size);
    expect(samples.map((run) => run.run_id)).toEqual([
      "A0-001",
      "A0-151",
      "A0-153",
      "A0-189",
      "A0-211",
      "A0-219",
      "A0-243",
      "A0-281",
    ]);
  });
});