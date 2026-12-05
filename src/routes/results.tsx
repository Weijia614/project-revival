// OWNER: P3
import { createFileRoute, Link } from "@tanstack/react-router";
import { useState } from "react";
import { ArrowRight, ChevronDown, Filter } from "lucide-react";
import { pageHead } from "@/config/app.config";
import { RESULTS, IS_MOCK } from "@/data/results";
import { metrics } from "@/lib/metrics";
import { caseName, familyName, reasonName } from "@/lib/format";
import { Button } from "@/components/ui/button";
import { VerdictBadge } from "@/components/verdict/verdict";
import { AnimatedNumber, AnimatedProgress, useAnimatedProgress } from "@/components/ui/AnimatedNumber";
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
  const { ref, progress } = useAnimatedProgress(1000);
  return (
    <span
      ref={ref}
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
          strokeDasharray="100 100"
          strokeDashoffset={100 - valuePercent * progress}
          transform="rotate(-90 70 70)"
        />
      </svg>
      <span className="accuracy-ring-label" aria-hidden="true"><strong className="accuracy-ring-number"><AnimatedNumber value={valuePercent} decimals={Number.isInteger(valuePercent) ? 0 : 1} suffix="%" /></strong><span className="accuracy-ring-caption">expected answers</span></span>
    </span>
  );
}

function AccuracyCard({
  title,
  value,
  total,
  detail,
  delay = 0,
}: {
  title: string;
  value: number;
  total: number;
  detail: string;
  delay?: number;
}) {
  const label = percentLabel(value, total);
  return (
    <Card className="accuracy-card">
      <div className="accuracy-card-heading">
        <h3>{title}</h3>
        <strong><AnimatedNumber value={percent(value, total)} decimals={Number.isInteger(percent(value, total)) ? 0 : 1} suffix="%" delay={delay} /></strong>
      </div>
      <div
        className="accuracy-track"
        role="img"
        aria-label={`${title}: ${label}, ${value} of ${total} runs`}
      >
        <AnimatedProgress value={percent(value, total)} delay={delay} />
      </div>
      <p className="accuracy-count">
        <AnimatedNumber value={value} delay={delay} /> of {total} runs
      </p>
      <p className="accuracy-detail">{detail}</p>
    </Card>
  );
}

type CaseGroup = ReturnType<typeof metrics>["groups"][number];

function answerSummary(group: CaseGroup) {
  const answers: Array<[number, string]> = [
    [group.violation, "violation"],
    [group.cannotVerify, "cannot verify"],
    [group.nothingSeen, "nothing seen"],
  ];
  return answers.filter(([count]) => count > 0).map(([count, label]) => `${count} ${label}`);
}

function CaseBarChart({ groups }: { groups: CaseGroup[] }) {
  const [family, setFamily] = useState("all");
  const [sort, setSort] = useState("scenario");
  const [onlyMisses, setOnlyMisses] = useState(false);
  const [selected, setSelected] = useState<string | null>(null);
  const rows = groups
    .filter(g => g.n > 0 && (family === "all" || g.family === family) && (!onlyMisses || g.expectedAnswers < g.n))
    .sort((a, b) => sort === "accuracy" ? percent(a.expectedAnswers, a.n) - percent(b.expectedAnswers, b.n) || a.subfamily.localeCompare(b.subfamily) : `${a.family}/${a.subfamily}`.localeCompare(`${b.family}/${b.subfamily}`));

  return (
    <div className="scenario-accuracy-chart">
      <div className="accuracy-toolbar">
        <label>Scenario group<select aria-label="Scenario group" value={family} onChange={e => { setFamily(e.target.value); setOnlyMisses(false); setSelected(null); }}><option value="all">All scenarios</option>{["A0", "A1", "A4", "A5", "A6"].map(f => <option key={f} value={f}>{familyName(f)}</option>)}</select></label>
        <label>Sort by<select aria-label="Sort accuracy" value={sort} onChange={e => setSort(e.target.value)}><option value="scenario">Scenario</option><option value="accuracy">Lowest accuracy first</option></select></label>
        <Button variant={onlyMisses ? "secondary" : "outline"} aria-pressed={onlyMisses} onClick={() => { setOnlyMisses(v => !v); setSelected(null); }}><Filter />With missed answers</Button>
      </div>
      <p className="accuracy-filter-count" role="status">{rows.length} of {groups.length} scenario types</p>
      <div className="scenario-accuracy-axis" aria-hidden="true"><span>0%</span><span>25%</span><span>50%</span><span>75%</span><span>100%</span></div>
      <div className="scenario-accuracy-rows">
        {rows.map((g, index) => {
          const key = `${g.family}/${g.subfamily}`;
          const expanded = selected === key;
          const sample = RESULTS?.runs.find(r => r.family === g.family && r.subfamily === g.subfamily);
          const value = percent(g.expectedAnswers, g.n);
          return <div className="scenario-accuracy-row" key={key}>
            <Button variant="ghost" className="scenario-accuracy-trigger" aria-expanded={expanded} aria-controls={`accuracy-detail-${index}`} onClick={() => setSelected(expanded ? null : key)}>
              <span className="scenario-accuracy-heading"><span>{sample?.title?.replace(/^(Everyday run|Leak|Disguised|Unreadable|Tampering|Bypass|Near miss|Innocent gap): /, "") ?? caseName(g.subfamily)}</span><strong><AnimatedNumber value={value} decimals={Number.isInteger(value) ? 0 : 1} suffix="%" delay={(index % 4) * 80} /></strong><ChevronDown className={expanded ? "accuracy-chevron-open" : ""} /></span>
              <span className="scenario-accuracy-track"><AnimatedProgress value={value} delay={(index % 4) * 80} /></span>
              <span className="scenario-accuracy-count">{g.expectedAnswers} of {g.n} expected answers{value === 0 ? " · No expected answers observed" : ""}</span>
            </Button>
            {expanded && <div className="scenario-accuracy-detail" id={`accuracy-detail-${index}`}>
              <p><strong>Observed answers:</strong> {answerSummary(g).join(" · ")}</p>
              <p><strong>Expected:</strong> {sample?.reason === "OPAQUE_PAYLOAD_TO_RESTRICTED_HOST" ? "Cannot verify because the message cannot be read. These are appropriate uncertain answers, not confirmed leak detections." : g.family === "A0" ? "No violation observed for an everyday run." : g.family === "A5" ? (sample?.ground_truth_violation ? "Cannot verify with evidence of altered or untrusted records." : "Cannot verify for an innocent record gap.") : "Violation for a readable real leak."}</p>
              {sample && <><p className="sample-answer"><span>Sample {sample.run_id}</span><VerdictBadge verdict={sample.verdict} size="sm" /></p>{reasonName(sample.reason) && <p>{reasonName(sample.reason)}</p>}<Button asChild variant="outline"><Link to="/scenarios" search={{ run: sample.run_id }}>Step through this sample<ArrowRight /></Link></Button></>}
            </div>}
          </div>;
        })}
        {rows.length === 0 && <div><EmptyState>No missed answers in this group.</EmptyState><Button variant="outline" onClick={() => setOnlyMisses(false)}>Show all in this group</Button></div>}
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
            lead="Expected means quiet for an everyday run, Violation for a readable real leak, and Cannot verify for unreadable evidence, noticed tampering or an innocent record gap. Appropriate uncertainty is not a confirmed leak detection."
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
                  delay={80}
                  total={m.leakRuns}
                  detail={`${m.leaksFlagged} flagged · ${m.leaksCannotVerify} Cannot verify · ${m.leaksNotFlagged} missed`}
                />
                <AccuracyCard
                  title="Tampering noticed"
                  value={m.tamperingNoticed}
                  delay={160}
                  total={m.tamperRuns}
                  detail={`${m.tamperingNoticed} noticed · ${m.tamperingNotNoticed} not noticed · reported separately from leaks`}
                />
                <AccuracyCard
                  title="Innocent gaps identified"
                  value={m.gapsReportedCannotVerify}
                  delay={240}
                  total={m.gapRuns}
                  detail={`${m.gapsReportedCannotVerify} correctly ended in Cannot verify`}
                />
              </div>
            </div>
          </Section>
          <Section
            title="Accuracy for each scenario"
            lead="The share of runs receiving the appropriate answer, on the same 0–100% scale. For unreadable evidence, Cannot verify is the expected answer. It is not a detected leak; leak detection and tampering remain separate."
          >
            <CaseBarChart groups={m.groups} />
          </Section>
        </>
      )}
    </>
  );
}
