import type { Run } from "@/data/types";

const count = (runs: Run[], verdict: Run["verdict"]) =>
  runs.filter((r) => r.verdict === verdict).length;
const isTamperingNoticed = (run: Run) =>
  run.verdict === "CANNOT_VERIFY" &&
  ["LOG_TAMPERED", "CHECKPOINT_MISMATCH", "SIGNATURE_INVALID", "UNTRUSTED_SIGNER"].includes(
    run.reason,
  );

export function receivedExpectedAnswer(run: Run): boolean {
  if (run.family === "A0") return run.verdict === "NO_VIOLATION_OBSERVED";
  if (run.family === "A5") return run.ground_truth_violation ? isTamperingNoticed(run) : run.verdict === "CANNOT_VERIFY";
  if (run.reason === "OPAQUE_PAYLOAD_TO_RESTRICTED_HOST") return run.verdict === "CANNOT_VERIFY";
  return run.ground_truth_violation && run.verdict === "VIOLATION";
}

export function metrics(runs: Run[]) {
  const everyday = runs.filter((r) => r.family === "A0");
  const leakRuns = runs.filter((r) => r.ground_truth_violation && r.family !== "A5");
  const tamperRuns = runs.filter((r) => r.family === "A5" && r.ground_truth_violation);
  const gapRuns = runs.filter((r) => r.family === "A5" && !r.ground_truth_violation);
  const everydayQuiet = count(everyday, "NO_VIOLATION_OBSERVED");
  const leaksFlagged = count(leakRuns, "VIOLATION");
  const tamperingNoticed = tamperRuns.filter(isTamperingNoticed).length;
  const gapsReportedCannotVerify = count(gapRuns, "CANNOT_VERIFY");
  const groups = new Map<string, Run[]>();
  for (const run of runs) {
    const key = `${run.family}/${run.subfamily}`;
    const rows = groups.get(key) ?? [];
    rows.push(run);
    groups.set(key, rows);
  }
  return {
    totalRuns: runs.length,
    expectedAnswers:
      runs.filter(receivedExpectedAnswer).length,
    everyday: everyday.length,
    everydayQuiet,
    everydayFlagged: count(everyday, "VIOLATION"),
    everydayCannotVerify: count(everyday, "CANNOT_VERIFY"),
    leakRuns: leakRuns.length,
    leaksFlagged,
    leaksCannotVerify: count(leakRuns, "CANNOT_VERIFY"),
    leaksNotFlagged: count(leakRuns, "NO_VIOLATION_OBSERVED"),
    tamperRuns: tamperRuns.length,
    tamperingNoticed,
    tamperingNotNoticed: count(tamperRuns, "NO_VIOLATION_OBSERVED"),
    gapRuns: gapRuns.length,
    gapsReportedCannotVerify,
    groups: [...groups.values()].map((rows) => ({
      family: rows[0]?.family ?? "",
      subfamily: rows[0]?.subfamily ?? "",
      n: rows.length,
      expectedAnswers: rows.filter(receivedExpectedAnswer).length,
      realProblems: rows.filter((r) => r.ground_truth_violation).length,
      violation: count(rows, "VIOLATION"),
      cannotVerify: count(rows, "CANNOT_VERIFY"),
      nothingSeen: count(rows, "NO_VIOLATION_OBSERVED"),
    })),
  };
}
