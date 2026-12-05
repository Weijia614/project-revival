// OWNER: P3
import { createFileRoute } from "@tanstack/react-router";
import type { CSSProperties } from "react";
import { pageHead } from "@/config/app.config";
import { RESULTS, IS_MOCK } from "@/data/results";
import { metrics } from "@/lib/metrics";
import { caseName } from "@/lib/format";
import { PageHeader, Callout, Card, Section, EmptyState } from "@/components/demo/ui";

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

type CaseGroup = ReturnType<typeof metrics>["groups"][number];

const CASE_TICK_STEP = 50;

function caseScale(max: number) {
  const axisMax = Math.max(CASE_TICK_STEP, Math.ceil(max / CASE_TICK_STEP) * CASE_TICK_STEP);
  const ticks: number[] = [];
  for (let tick = 0; tick <= axisMax; tick += CASE_TICK_STEP) ticks.push(tick);
  return { axisMax, ticks };
}

function answerSummary(group: CaseGroup) {
  const answers: Array<[number, string]> = [
    [group.violation, "violation"],
    [group.cannotVerify, "cannot verify"],
    [group.nothingSeen, "nothing seen"],
  ];
  return answers.filter(([count]) => count > 0).map(([count, label]) => `${count} ${label}`);
}

function CaseBarChart({ groups }: { groups: CaseGroup[] }) {
  const rows = groups
    .filter((g) => g.n > 0)
    .sort((a, b) =>
      a.family === b.family ? b.n - a.n : a.family.localeCompare(b.family, "en", { numeric: true }),
    );
  const { axisMax, ticks } = caseScale(Math.max(...rows.map((g) => g.n)));
  const stepWidth = (CASE_TICK_STEP / axisMax) * 100;

  return (
    <div
      className="case-chart"
      style={{ "--case-step": `${stepWidth}%` } as CSSProperties}
    >
      <div className="case-legend">
        <span>
          <i className="case-swatch case-swatch-bad" />
          Violation
        </span>
        <span>
          <i className="case-swatch case-swatch-unk" />
          Cannot verify
        </span>
        <span>
          <i className="case-swatch case-swatch-ok" />
          Nothing seen
        </span>
      </div>
      <div className="case-rows">
        {rows.map((g) => (
          <div
            className="case-row"
            key={`${g.family}/${g.subfamily}`}
            role="img"
            aria-label={`${g.family} ${caseName(g.subfamily)}: ${g.n} runs, ${answerSummary(
              g,
            ).join(", ")}`}
          >
            <div className="case-row-head">
              <span className="case-row-name">
                <strong>{g.family}</strong> · {caseName(g.subfamily)}
              </span>
              <span className="case-row-count">{answerSummary(g).join(" · ")}</span>
            </div>
            <div className="case-bar-track">
              <div className="case-bar">
                {g.violation > 0 && (
                  <span
                    className="case-seg case-seg-bad"
                    style={{ width: `${percent(g.violation, axisMax)}%` }}
                  />
                )}
                {g.cannotVerify > 0 && (
                  <span
                    className="case-seg case-seg-unk"
                    style={{ width: `${percent(g.cannotVerify, axisMax)}%` }}
                  />
                )}
                {g.nothingSeen > 0 && (
                  <span
                    className="case-seg case-seg-ok"
                    style={{ width: `${percent(g.nothingSeen, axisMax)}%` }}
                  />
                )}
              </div>
            </div>
          </div>
        ))}
      </div>
      <div className="case-axis" aria-hidden="true">
        {ticks.map((tick) => (
          <span key={tick} style={{ left: `${percent(tick, axisMax)}%` }}>
            {tick}
          </span>
        ))}
        <p className="case-axis-caption">runs of our scenarios</p>
      </div>
    </div>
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
            lead="Every bar is one kind of case on our scenarios, drawn to the same scale. Colour shows the answer the checker gave."
          >
            <CaseBarChart groups={m.groups} />
          </Section>
        </>
      )}
    </>
  );
}
