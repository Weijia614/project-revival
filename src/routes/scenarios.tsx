// OWNER: P1
import { useEffect, useRef, useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { Play, ChevronLeft, ChevronRight, RotateCcw, Eye } from "lucide-react";
import { pageHead, VERDICTS } from "@/config/app.config";
import { RESULTS } from "@/data/results";
import type { Run } from "@/data/types";
import { ScenarioDiagram } from "@/components/scenarios/ScenarioDiagram";
import { familyName, reasonName } from "@/lib/format";
import { sampleRuns, scenarioTitle } from "@/lib/scenarios";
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
       "Explore sample runs for each scenario and destination-specific violation, compare approaches, and step through the recorded evidence.",
    ),
  component: Scenarios,
});
function RunDetail({ run }: { run: Run }) {
  const [step, setStep] = useState(false);
  const [visible, setVisible] = useState(1);
  const [revealed, setRevealed] = useState(true);
  const last = visible >= run.events.length;
  const timelineRef = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (!step) return;
    const items = timelineRef.current?.querySelectorAll("li");
    items?.[items.length - 1]?.scrollIntoView({ behavior: "smooth", block: "center" });
  }, [step, visible]);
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
        </p>
        <h2>{scenarioTitle(run)}</h2>
        <ScenarioDiagram run={run} />
        {revealed ? (
          <VerdictBadge verdict={run.verdict} size="lg" />
        ) : (
          <p className="hidden-verdict">Go through the events, then select “Show the verdict” to see the answer.</p>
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
        <div ref={timelineRef}>
        <EventTimeline
          events={step ? run.events.slice(0, visible) : run.events}
          evidence={run.evidence_event_seqs}
        />
        </div>
      </Section>
    </div>
  );
}
function Scenarios() {
  const runs = sampleRuns(RESULTS?.runs ?? []);
  const [selected, setSelected] = useState(runs[0]?.run_id ?? "");
  const run = runs.find((r) => r.run_id === selected);
  const families = [...new Set(runs.map((r) => r.family))];
  const index = runs.findIndex((r) => r.run_id === selected);
  function go(delta: number) {
    const next = runs[index + delta];
    if (next) setSelected(next.run_id);
  }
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
            {families.map((family) => {
              const samples = runs.filter((sample) => sample.family === family);
              return (
                <div className="run-group" key={family}>
                  <h2>{familyName(family)}</h2>
                  {samples.map((sample) => {
                    return (
                      <Button
                        variant="ghost"
                        className="run-button"
                        key={sample.run_id}
                        aria-current={run.run_id === sample.run_id ? "true" : undefined}
                        onClick={() => setSelected(sample.run_id)}
                      >
                        <span className="run-dot" aria-hidden="true">
                          {VERDICTS[sample.verdict].symbol}
                        </span>
                        <span>
                          {scenarioTitle(sample)}
                        </span>
                      </Button>
                    );
                  })}
                </div>
              );
            })}
          </nav>
          <div>
            <div className="sample-stepper" role="group" aria-label="Step through sample runs">
              <Button variant="outline" onClick={() => go(-1)} disabled={index <= 0}>
                <ChevronLeft />
                Previous sample
              </Button>
              <span className="run-meta" role="status">
                Sample {index + 1} of {runs.length}
              </span>
              <Button variant="outline" onClick={() => go(1)} disabled={index >= runs.length - 1}>
                Next sample
                <ChevronRight />
              </Button>
            </div>
            <RunDetail key={run.run_id} run={run} />
          </div>
        </div>
      )}
    </>
  );
}
