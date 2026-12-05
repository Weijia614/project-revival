import { describe, expect, it } from "vitest";
import {
  PITCH_DURATION,
  PITCH_SCENES,
  PITCH_STARTS,
  formatPitchTime,
  pitchSceneAt,
  pitchSceneIndex,
} from "@/lib/pitch";

describe("90-second pitch timing", () => {
  it("lasts exactly 90 seconds", () => {
    expect(PITCH_DURATION).toBe(90);
    expect(PITCH_SCENES.reduce((total, scene) => total + scene.duration, 0)).toBe(90);
  });

  it("moves from the promise to the approach at 10 seconds", () => {
    expect(pitchSceneAt(0).scene.id).toBe("promise");
    expect(pitchSceneAt(9.99).scene.id).toBe("promise");
    expect(pitchSceneAt(10).scene.id).toBe("method");
  });

  it("ends on the takeaway with a complete progress bar", () => {
    const end = pitchSceneAt(90);
    expect(end.scene.id).toBe("closing");
    expect(end.progress).toBe(1);
    expect(formatPitchTime(end.start)).toBe("1:22");
  });

  it("can jump directly to each chapter", () => {
    for (const [index, scene] of PITCH_SCENES.entries()) {
      expect(pitchSceneIndex(scene.id)).toBe(index);
      expect(pitchSceneAt(PITCH_STARTS[index]!).scene.id).toBe(scene.id);
    }
  });
});
