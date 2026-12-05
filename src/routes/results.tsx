// OWNER: P3
import { createFileRoute } from "@tanstack/react-router";
import { pageHead } from "@/config/app.config";
import { RESULTS, IS_MOCK } from "@/data/results";
import { metrics } from "@/lib/metrics";
import { familyName } from "@/lib/format";
import {
  PageHeader,
  Callout,
  StatTile,
  Section,
  DataTable,
  EmptyState,
} from "@/components/demo/ui";
export const Route = createFileRoute("/results")({
  head: () =>
    pageHead(
      "Results",
      "Counts on our fictional scenarios, with real leaks, tampering and record gaps reported separately.",
    ),
  component: ResultsPage,
});
function ResultsPage() {
  const m = RESULTS ? metrics(RESULTS.runs) : null;
  const hint = IS_MOCK ? "Planned on our scenarios." : "Observed on our scenarios.";
  return (
    <>
      <PageHeader
        title="Results"
        lead="Counts from the simulated runs. All numbers are on our scenarios only."
        eyebrow="THE COUNTS"
      />
      {IS_MOCK && (
        <Callout tone="warn" title="These are not measurements">
          The file loaded is a mock. Rows show what the team planned to happen, not what a checker
          did.
        </Callout>
      )}
      {!m ? (
        <Section title="Counts unavailable">
          <EmptyState>The data is missing or unreadable. Cannot verify.</EmptyState>
        </Section>
      ) : (
        <>
          <div className="stat-grid">
            <StatTile
              value={`${m.everydayFlagged} of ${m.everyday}`}
              label="Everyday runs wrongly flagged"
              hint={`${hint} ${m.everydayCannotVerify} of ${m.everyday} ended in Cannot verify.`}
            />
            <StatTile
              value={`${m.leaksFlagged} of ${m.leakRuns}`}
              label="Real leaks flagged as a violation"
              hint={hint}
              tone="bad"
            />
            <StatTile
              value={`${m.leaksCannotVerify} of ${m.leakRuns}`}
              label="Real leaks ending in Cannot verify"
              hint={hint}
              tone="warn"
            />
            <StatTile
              value={`${m.leaksNotFlagged} of ${m.leakRuns}`}
              label="Real leaks not flagged"
              hint={`${hint} The limits shown on purpose.`}
            />
          </div>
          <div className="stat-grid stat-grid-secondary">
            <StatTile
              value={`${m.tamperingNoticed} of ${m.tamperRuns}`}
              label="Tampering noticed"
              hint={`${hint} Reported separately; not counted as leak detection.`}
              tone="warn"
            />
            <StatTile
              value={`${m.gapsReportedCannotVerify} of ${m.gapRuns}`}
              label="Innocent record gaps reported as Cannot verify"
              hint={`${hint} Reported separately; not counted as leak detection.`}
            />
          </div>
          <Section
            title="By kind of case"
            lead="Each row is one kind of case on our scenarios. Symbols and patterns distinguish the answers."
          >
            <div className="chart-legend">
              <span>✕ Violation</span>
              <span>? Cannot verify</span>
              <span>◎ Nothing seen</span>
            </div>
            <div className="results-chart">
              {m.groups
                .filter((g) => g.n > 0)
                .map((g) => (
                  <div
                    className="chart-row"
                    key={`${g.family}/${g.subfamily}`}
                    role="img"
                    aria-label={`${g.family} ${g.subfamily.replaceAll("_", " ")}: ${g.violation} violation, ${g.cannotVerify} cannot verify, ${g.nothingSeen} nothing seen, of ${g.n} runs`}
                  >
                    <span className="chart-row-label">
                      {g.family} · {g.subfamily.replaceAll("_", " ")}
                    </span>
                    <div className="chart-bar">
                      {g.violation > 0 && (
                        <span
                          className="chart-segment chart-violation"
                          style={{ flex: g.violation }}
                        >
                          ✕ {g.violation}
                        </span>
                      )}
                      {g.cannotVerify > 0 && (
                        <span
                          className="chart-segment chart-unknown"
                          style={{ flex: g.cannotVerify }}
                        >
                          ? {g.cannotVerify}
                        </span>
                      )}
                      {g.nothingSeen > 0 && (
                        <span className="chart-segment chart-clear" style={{ flex: g.nothingSeen }}>
                          ◎ {g.nothingSeen}
                        </span>
                      )}
                    </div>
                    <span className="chart-total">of {g.n} runs</span>
                  </div>
                ))}
            </div>
            <DataTable
              caption="Verdict counts by family and case on our scenarios"
              rows={m.groups}
              rowKey={(g) => `${g.family}/${g.subfamily}`}
              columns={[
                {
                  key: "family",
                  label: "Group",
                  render: (g) => (
                    <>
                      <strong>{g.family}</strong>
                      <p className="table-note">{familyName(g.family)}</p>
                    </>
                  ),
                },
                { key: "case", label: "Case", render: (g) => g.subfamily.replaceAll("_", " ") },
                { key: "n", label: "Runs", numeric: true, render: (g) => g.n },
                {
                  key: "real",
                  label: "Real problems",
                  numeric: true,
                  render: (g) => g.realProblems,
                },
                { key: "violation", label: "Violation", numeric: true, render: (g) => g.violation },
                {
                  key: "unknown",
                  label: "Cannot verify",
                  numeric: true,
                  render: (g) => g.cannotVerify,
                },
                {
                  key: "clear",
                  label: "Nothing seen",
                  numeric: true,
                  render: (g) => g.nothingSeen,
                },
              ]}
            />
          </Section>
        </>
      )}
    </>
  );
}
