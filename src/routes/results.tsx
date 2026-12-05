// OWNER: P3
import { createFileRoute } from "@tanstack/react-router";
import { pageHead } from "@/config/app.config";
import { RESULTS, IS_MOCK } from "@/data/results";
import { metrics } from "@/lib/metrics";
import { caseName, familyName } from "@/lib/format";
import { PageHeader, Callout, Card, Section, DataTable, EmptyState } from "@/components/demo/ui";

export const Route = createFileRoute("/results")({
  head: () =>
    pageHead(
      "Results",
      "Accuracy graphs on our fictional scenarios, with real leaks, tampering and record gaps reported separately.",
    ),
  component: ResultsPage,
});

function percent(value: number, total: number) {
  return total > 0 ? (value / total) * 100 : 0;
}

function percentLabel(value: number, total: number) {
  const valuePercent = percent(value, total);
  return `${Number.isInteger(valuePercent) ? valuePercent.toFixed(0) : valuePercent.toFixed(1)}%`;
}

function AccuracyRing({ value, total }: { value: number; total: number }) {
  const valuePercent = percent(value, total);
  return (
    <div
      className="accuracy-ring"
      role="img"
      aria-label={`${percentLabel(value, total)}: ${value} of ${total} runs received the expected answer`}
    >
      <svg viewBox="0 0 140 140" aria-hidden="true">
        <circle className="accuracy-ring-track" cx="70" cy="70" r="56" pathLength="100" />
        <circle
          className="accuracy-ring-value"
          cx="70"
          cy="70"
          r="56"
          pathLength="100"
          strokeDasharray={`${valuePercent} 100`}
          transform="rotate(-90 70 70)"
        />
        <text className="accuracy-ring-number" x="70" y="68" textAnchor="middle">
          {percentLabel(value, total)}
        </text>
        <text className="accuracy-ring-caption" x="70" y="88" textAnchor="middle">
          expected answers
        </text>
      </svg>
    </div>
  );
}

function AccuracyCard({
  title,
  value,
  total,
  detail,
}: {
  title: string;
  value: number;
  total: number;
  detail: string;
}) {
  const label = percentLabel(value, total);
  return (
    <Card className="accuracy-card">
      <div className="accuracy-card-heading">
        <h3>{title}</h3>
        <strong>{label}</strong>
      </div>
      <div
        className="accuracy-track"
        role="img"
        aria-label={`${title}: ${label}, ${value} of ${total} runs`}
      >
        <span style={{ width: `${percent(value, total)}%` }} />
      </div>
      <p className="accuracy-count">
        {value} of {total} runs
      </p>
      <p className="accuracy-detail">{detail}</p>
    </Card>
  );
}

function ResultsPage() {
  const m = RESULTS ? metrics(RESULTS.runs) : null;
  const hint = IS_MOCK ? "Planned on our scenarios." : "Observed on our scenarios.";
  return (
    <>
      <PageHeader
        title="Results"
        lead="Accuracy graphs from the simulated runs. All numbers describe our scenarios only, not real-world performance."
        eyebrow="THE ACCURACY"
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
          <Section
            eyebrow="AT A GLANCE"
            title="How often did the checker give the expected answer?"
            lead="Expected means quiet for an everyday run, Violation for a real leak, and Cannot verify for noticed tampering or an innocent record gap."
          >
            <div className="accuracy-overview">
              <Card className="accuracy-summary">
                <AccuracyRing value={m.expectedAnswers} total={m.totalRuns} />
                <div className="accuracy-summary-copy">
                  <p className="eyebrow">ALL SCENARIOS</p>
                  <h3>
                    {m.expectedAnswers} of {m.totalRuns} runs matched the expected answer
                  </h3>
                  <p>
                    {hint} The remaining {m.totalRuns - m.expectedAnswers} runs include leaks or
                    tampering that the checker did not identify.
                  </p>
                </div>
              </Card>
              <div className="accuracy-grid">
                <AccuracyCard
                  title="Everyday runs stayed quiet"
                  value={m.everydayQuiet}
                  total={m.everyday}
                  detail={`${m.everydayFlagged} wrongly flagged · ${m.everydayCannotVerify} Cannot verify`}
                />
                <AccuracyCard
                  title="Real leaks flagged"
                  value={m.leaksFlagged}
                  total={m.leakRuns}
                  detail={`${m.leaksFlagged} flagged · ${m.leaksCannotVerify} Cannot verify · ${m.leaksNotFlagged} missed`}
                />
                <AccuracyCard
                  title="Tampering noticed"
                  value={m.tamperingNoticed}
                  total={m.tamperRuns}
                  detail={`${m.tamperingNoticed} noticed · ${m.tamperingNotNoticed} not noticed · reported separately from leaks`}
                />
                <AccuracyCard
                  title="Innocent gaps identified"
                  value={m.gapsReportedCannotVerify}
                  total={m.gapRuns}
                  detail={`${m.gapsReportedCannotVerify} correctly ended in Cannot verify`}
                />
              </div>
            </div>
          </Section>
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
                    aria-label={`${g.family} ${caseName(g.subfamily)}: ${g.violation} violation, ${g.cannotVerify} cannot verify, ${g.nothingSeen} nothing seen, of ${g.n} runs`}
                  >
                    <span className="chart-row-label">
                      {g.family} · {caseName(g.subfamily)}
                    </span>
                    <div className="chart-bar">
                      {g.violation > 0 && (
                        <span className="chart-segment chart-violation" style={{ flex: g.violation }}>
                          ✕ {g.violation}
                        </span>
                      )}
                      {g.cannotVerify > 0 && (
                        <span className="chart-segment chart-unknown" style={{ flex: g.cannotVerify }}>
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
                { key: "case", label: "Case", render: (g) => caseName(g.subfamily) },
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
