export const PITCH_SCENES = [
  { id: "promise", label: "The promise", duration: 10 },
  { id: "method", label: "The approach", duration: 12 },
  { id: "everyday", label: "Everyday run", duration: 12 },
  { id: "catch", label: "The catch", duration: 16 },
  { id: "tamper", label: "Altered record", duration: 12 },
  { id: "limits", label: "Known limits", duration: 12 },
  { id: "results", label: "The counts", duration: 8 },
  { id: "closing", label: "The takeaway", duration: 8 },
] as const;

export type PitchSceneId = (typeof PITCH_SCENES)[number]["id"];
export const PITCH_DURATION = PITCH_SCENES.reduce((total, scene) => total + scene.duration, 0);
export const PITCH_STARTS = PITCH_SCENES.map((_, index) =>
  PITCH_SCENES.slice(0, index).reduce((total, scene) => total + scene.duration, 0),
);

export function pitchSceneIndex(id: PitchSceneId) {
  return PITCH_SCENES.findIndex((scene) => scene.id === id);
}

export function pitchSceneAt(seconds: number) {
  const lastIndex = PITCH_SCENES.length - 1;
  const last = PITCH_SCENES[lastIndex]!;
  if (!Number.isFinite(seconds) || seconds <= 0)
    return { index: 0, scene: PITCH_SCENES[0]!, start: 0, progress: 0 };
  if (seconds >= PITCH_DURATION)
    return { index: lastIndex, scene: last, start: PITCH_STARTS[lastIndex]!, progress: 1 };
  const index = PITCH_SCENES.findIndex(
    (scene, i) => seconds >= PITCH_STARTS[i]! && seconds < PITCH_STARTS[i]! + scene.duration,
  );
  const safeIndex = index < 0 ? 0 : index;
  const scene = PITCH_SCENES[safeIndex]!;
  const start = PITCH_STARTS[safeIndex]!;
  return {
    index: safeIndex,
    scene,
    start,
    progress: Math.min(1, Math.max(0, (seconds - start) / scene.duration)),
  };
}

export function formatPitchTime(seconds: number) {
  const safe = Math.max(0, Math.min(PITCH_DURATION, Math.floor(seconds)));
  return `${Math.floor(safe / 60)}:${String(safe % 60).padStart(2, "0")}`;
}
