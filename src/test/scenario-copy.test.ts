import { describe, expect, it } from "vitest";
import { RESULTS } from "@/data/results";
import { sampleRuns, scenarioKey } from "@/lib/scenarios";
import { scenarioCopy } from "@/lib/scenarioCopy";

const runs = RESULTS?.runs ?? [];
const samples = sampleRuns(runs);

describe("Scenario walkthrough copy", () => {
  it("gives every scenario type a story and a plain-language note", () => {
    expect(samples).toHaveLength(19);
    for (const run of samples) {
      const copy = scenarioCopy(run);
      expect(copy, scenarioKey(run)).toBeTruthy();
      expect(copy!.story.length).toBeGreaterThan(20);
      expect(copy!.note.length).toBeGreaterThan(10);
    }
  });

  it("keeps internal shorthand out of the shown note", () => {
    for (const run of samples) {
      const note = scenarioCopy(run)!.note;
      for (const jargon of ["B1", "B0", "decision", "ASSUMPTION", "tail cut", "cnry_", "outcome_class"]) {
        expect(note, `${scenarioKey(run)}: ${note}`).not.toContain(jargon);
      }
    }
  });

  it("never shows a story longer than two sentences", () => {
    for (const run of samples) {
      const story = scenarioCopy(run)!.story;
      expect(story, scenarioKey(run)).not.toMatch(/\.\s+\S+\./);
    }
  });
});
