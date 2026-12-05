import { describe, expect, it } from "vitest";
import { RESULTS } from "@/data/results";
import { sampleRuns, scenarioDestination } from "@/lib/scenarios";

describe("Scenario samples", () => {
  it("shows no sample runs — the team hid every scenario group", () => {
    expect(sampleRuns(RESULTS?.runs ?? [])).toHaveLength(0);
  });
  it("keeps all 424 runs in the full results", () => {
    expect(RESULTS?.runs ?? []).toHaveLength(424);
  });
  it("keeps wrong-place destinations available for samples elsewhere", () => {
    const wrongPlace = (RESULTS?.runs ?? []).filter((run) => run.family === "A1");
    expect(new Set(wrongPlace.map(scenarioDestination)).size).toBe(23);
  });
});
