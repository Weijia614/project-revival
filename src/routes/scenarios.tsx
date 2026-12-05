// OWNER: P1
import { useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { Play, ChevronRight, RotateCcw, Eye } from "lucide-react";
import { pageHead, VERDICTS } from "@/config/app.config";
import { RESULTS } from "@/data/results";
import type { Run } from "@/data/types";
import { familyName, reasonName } from "@/lib/format";
import { sampleRuns, scenarioRuns } from "@/lib/scenarios";
import { PageHeader, Card, Callout, EmptyState, ToConfirm, Section } from "@/components/demo/ui";
import { Button } from "@/components/ui/button";
import {
  ClaimCard,
  VerdictBadge,
  BaselineCompare,
  EventTimeline,
} from "@/components/verdict/verdict";
export const Route = createFileRoute("/scenarios")({
  head: () =>
    pageHead(
      "Scenarios",
      "Explore one sample run for each scenario, switch to the other runs in it, compare the approaches, and step through the recorded evidence.",
    ),
  component: Scenarios,
});
function RunDetail({
  run,
  siblings,
  onSelect,
}: {
  run: Run;
  siblings: Run[];
  onSelect: (runId: string) => void;
}) {
  const [step, setStep] = useState(false);
  const [visible, setVisible] = useState(1);
  const [revealed, setRevealed] = useState(true);
  const last = visible >= run.events.length;
  const position = siblings.findIndex((s) => s.run_id === run.run_id) + 1;
  function start() {
    setStep(true);
    setVisible(1);
    setRevealed(false);
  }
  function everything() {
    setStep(false);
    setRevealed(true);
    setVisible(run.events.length);
  }
  return (
    <div className="run-detail" aria-live="polite">
      <Card>
        <p className="eyebrow">
          <span className="mono">{run.run_id}</span>
          <span aria-hidden="true">/</span>
          {familyName(run.family)}
        </p>
        <h2>{run.title}</h2>
        {revealed ? (
          <VerdictBadge verdict={run.verdict} size="lg" />
        ) : (
          <p className="hidden-verdict">Verdict hidden until you reveal it</p>
        )}
        {revealed && reasonName(run.reason) && (
          <p className="run-reason">
            <strong>Why:</strong> {reasonName(run.reason)}
          </p>
        )}
        {revealed && run.note && <p className="run-note">{run.note}</p>}
        <p className="run-meta">
          Tracer records touched in this run: {run.canaries_touched ?? <ToConfirm />}
        </p>
        {siblings.length > 1 && (
          <div className="run-picker">
            <label htmlFor="sibling-run">Other runs in this scenario</label>
            <select
              id="sibling-run"
              value={run.run_id}
              onChange={(event) => onSelect(event.target.value)}
            >
              {siblings.map((sibling, index) => (
                <option key={sibling.run_id} value={sibling.run_id}>
                  {index + 1}. {sibling.run_id} — {VERDICTS[sibling.verdict].short}
                </option>
              ))}
            </select>
            <span className="mono">Run {position} of {siblings.length}</span>
          </div>
        )}
        {revealed && run.outcome_class === "EXPECTED_MISS" && (
          <Callout tone="warn">
            A known limit, planned in advance: this kind of case is expected to slip past the
            checker. We show it on purpose so the limits are visible.
          </Callout>
        )}
        <div className="step-controls">
          {!step ? (
            <Button variant="outline" onClick={start}>
              <Play />
              Step through this run
            </Button>
          ) : (
            <>
              <Button
                onClick={() => setVisible((n) => Math.min(n + 1, run.events.length))}
                disabled={last}
              >
                <ChevronRight />
                Next event
              </Button>
              <Button
                variant="outline"
                onClick={() => setRevealed(true)}
                disabled={!last || revealed}
              >
                <Eye />
                Show the verdict
              </Button>
              <Button variant="ghost" onClick={start}>
                <RotateCcw />
                Reset
              </Button>
              <Button variant="ghost" onClick={everything}>
                Show everything
              </Button>
            </>
          )}
        </div>
        {step && (
          <p className="run-meta" role="status">
            {Math.min(visible, run.events.length)} of {run.events.length} events shown
            {last ? " · All recorded events are visible." : ""}
          </p>
        )}
      </Card>
      {revealed && <BaselineCompare run={run} />}
      <Section eyebrow="THE EVIDENCE" title="Recorded events">
        <EventTimeline
          events={step ? run.events.slice(0, visible) : run.events}
          evidence={run.evidence_event_seqs}
        />
      </Section>
    </div>
  );
}
function Scenarios() {
  const allRuns = RESULTS?.runs ?? [];
  const runs = sampleRuns(allRuns);
  const [selected, setSelected] = useState(runs[0]?.run_id ?? "");
  const run = allRuns.find((r) => r.run_id === selected) ?? runs[0];
  const siblings = run ? scenarioRuns(allRuns, run.family, run.subfamily) : [];
  const activeKey = run ? JSON.stringify([run.family, run.subfamily]) : "";
  const families = [...new Set(runs.map((r) => r.family))];
  return (
    <>
      <PageHeader
        title="Scenarios"
        lead="Follow the evidence in a run — including the cases the observer cannot see."
        eyebrow="THE EVIDENCE"
      />
      <ClaimCard />
      {!run ? (
        <Section eyebrow="THE RUN" title="Run details">
          <EmptyState>No usable runs are available. Cannot verify.</EmptyState>
        </Section>
      ) : (
        <div className="scenario-layout">
          <nav className="run-list" aria-label="Choose a kind of case">
            {families.map((family) => (
              <div className="run-group" key={family}>
                <h2>{familyName(family)}</h2>
                {runs
                  .filter((sample) => sample.family === family)
                  .map((sample) => {
                    return (
                      <Button
                        variant="ghost"
                        className="run-button"
                        key={sample.run_id}
                        aria-current={
                          JSON.stringify([sample.family, sample.subfamily]) === activeKey
                            ? "true"
                            : undefined
                        }
                        onClick={() => setSelected(sample.run_id)}
                      >
                        <span className="run-dot" aria-hidden="true">
                          {VERDICTS[sample.verdict].symbol}
                        </span>
                        <span>
                          {sample.title}
                        </span>
                      </Button>
                    );
                  })}
              </div>
            ))}
          </nav>
          <div>
            <RunDetail key={run.run_id} run={run} siblings={siblings} onSelect={setSelected} />
          </div>
        </div>
      )}
    </>
  );
}
