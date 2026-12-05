// OWNER: P1
import { useEffect, useRef, useState } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import { ChevronLeft, ChevronRight, RotateCcw, Eye } from "lucide-react";
import { pageHead } from "@/config/app.config";
import { RESULTS } from "@/data/results";
import type { Run } from "@/data/types";
import { ScenarioDiagram } from "@/components/scenarios/ScenarioDiagram";
import { familyName, reasonName } from "@/lib/format";
import { GUIDED_RUN_ID, guidedRun, sampleRuns } from "@/lib/scenarios";
import { scenarioCopy } from "@/lib/scenarioCopy";
import {
  PageHeader,
  Card,
  Callout,
  EmptyState,
  ToConfirm,
  Section,
} from "@/components/demo/ui";
import { Button } from "@/components/ui/button";
import {
  VerdictBadge,
  BaselineCompare,
  EventTimeline,
} from "@/components/verdict/verdict";

export const Route = createFileRoute("/scenarios")({
  validateSearch: (search: Record<string, unknown>): { run?: string } => typeof search["run"] === "string" ? { run: search["run"] } : {},
  head: () =>
    pageHead(
      "Scenarios",
      "Pick a scenario and step through it: what the observer saw, what the checker answered, and what each approach would say.",
    ),
  component: Scenarios,
});

const STEPS = [
  { key: "record", title: "What the record shows", caption: "What the observer saw." },
  { key: "answer", title: "What the checker answered", caption: "The answer, and why." },
  { key: "compare", title: "What each approach would say", caption: "Three ways of looking at it." },
  { key: "point", title: "What this shows", caption: "" },
] as const;

const FAMILY_ORDER = ["A0", "A1", "A4", "A5", "A6"];

function GuidedRun({ run }: { run: Run }) {
  const [step, setStep] = useState(0);
  const [visible, setVisible] = useState(1);
  const copy = scenarioCopy(run);
  const timelineRef = useRef<HTMLDivElement>(null);
  const allEvents = visible >= run.events.length;
  const last = step === STEPS.length - 1;

  useEffect(() => {
    if (step !== 0) return;
    const items = timelineRef.current?.querySelectorAll("li");
    items?.[items.length - 1]?.scrollIntoView({ behavior: "smooth", block: "center" });
  }, [step, visible]);

  function next() {
    if (step === 0 && !allEvents) {
      setVisible((n) => Math.min(n + 1, run.events.length));
      return;
    }
    setStep((s) => Math.min(s + 1, STEPS.length - 1));
  }
  function back() {
    if (step === 0 && visible > 1) {
      setVisible((n) => n - 1);
      return;
    }
    setStep((s) => Math.max(s - 1, 0));
  }
  function restart() {
    setStep(0);
    setVisible(1);
  }

  const current = STEPS[step] ?? STEPS[0];

  return (
    <div className="guided">
      <nav className="guided-steps" aria-label="Walkthrough steps">
        <ol>
          {STEPS.map((item, i) => (
            <li key={item.key}>
              <button
                type="button"
                className="guided-step"
                aria-current={i === step ? "step" : undefined}
                onClick={() => setStep(i)}
              >
                <span className="guided-step-num mono" aria-hidden="true">
                  {i + 1}
                </span>
                <span>{item.title}</span>
              </button>
            </li>
          ))}
        </ol>
      </nav>

      <Card className="guided-body">
        <p className="eyebrow">
          <span className="mono">{run.run_id}</span>
        </p>
        <p className="guided-run-title">{run.title}</p>
        {copy && <p className="scenario-story">{copy.story}</p>}
        <h2>{current.title}</h2>
        {current.caption && <p className="run-note">{current.caption}</p>}

        {step === 0 && (
          <>
            <ScenarioDiagram run={run} />
            <div ref={timelineRef}>
              <EventTimeline
                events={run.events.slice(0, visible)}
                evidence={run.evidence_event_seqs}
              />
            </div>
            <p className="run-meta" role="status">
              {Math.min(visible, run.events.length)} of {run.events.length} events shown
              {allEvents ? " · All recorded events are visible." : ""}
            </p>
          </>
        )}

        {step === 1 && (
          <>
            <VerdictBadge verdict={run.verdict} size="lg" />
            {reasonName(run.reason) && (
              <p className="run-reason">
                <strong>Why:</strong> {reasonName(run.reason)}
              </p>
            )}
            <p className="run-meta">
              Tracer records touched in this run: {run.canaries_touched ?? <ToConfirm />}
            </p>
            {run.outcome_class === "EXPECTED_MISS" && (
              <Callout tone="warn">
                A known limit, planned in advance: this kind of case is expected to slip past the
                checker. We show it on purpose so the limits are visible.
              </Callout>
            )}
          </>
        )}

        {step === 2 && <BaselineCompare run={run} />}

        {step === 3 && (
          <>
            {copy?.note && <p className="run-note">{copy.note}</p>}
            <Callout tone="info" title="The point of this example">
              <p>
                The checker answered from the record, not from what the vendor said. All runs are
                counted on <Link to="/results">Results</Link>; the limits are on{" "}
                <Link to="/trust-limits">Trust &amp; limits</Link>.
              </p>
            </Callout>
          </>
        )}

        <div className="step-controls">
          <Button variant="outline" onClick={back} disabled={step === 0 && visible === 1}>
            <ChevronLeft />
            Back
          </Button>
          {last ? (
            <Button onClick={restart}>
              <RotateCcw />
              Start again
            </Button>
          ) : (
            <Button onClick={next}>
              {step === 0 && !allEvents ? "Next event" : "Next"}
              <ChevronRight />
            </Button>
          )}
          {step === 0 && !allEvents && (
            <Button variant="ghost" onClick={() => setVisible(run.events.length)}>
              <Eye />
              Show all events
            </Button>
          )}
        </div>
        <p className="run-meta" role="status">
          Step {step + 1} of {STEPS.length}
        </p>
      </Card>
    </div>
  );
}

function Scenarios() {
  const runs = RESULTS?.runs ?? [];
  const samples = sampleRuns(runs);
  const search = Route.useSearch();
  const [selectedId, setSelectedId] = useState(search.run ?? GUIDED_RUN_ID);
  useEffect(() => { if (search.run) setSelectedId(search.run); }, [search.run]);
  const run = samples.find((sample) => sample.run_id === selectedId) ?? guidedRun(samples);

  return (
    <>
      <PageHeader
        title="Scenarios"
        lead="Pick a scenario and step through it: what the observer saw, what the checker answered, and what each approach would say."
        eyebrow="THE EVIDENCE"
      />
      {!run ? (
        <Section eyebrow="THE RUN" title="Run details">
          <EmptyState>
            No sample run is available. Every kind of case is still counted on{" "}
            <Link to="/results">Results</Link>.
          </EmptyState>
        </Section>
      ) : (
        <>
          <div className="scenario-picker">
            <label htmlFor="scenario-select">Choose a scenario</label>
            <select
              id="scenario-select"
              value={run.run_id}
              onChange={(event) => setSelectedId(event.target.value)}
            >
              {FAMILY_ORDER.map((family) => {
                const familyRuns = samples.filter((sample) => sample.family === family);
                return familyRuns.length ? (
                  <optgroup key={family} label={familyName(family)}>
                    {familyRuns.map((sample) => (
                      <option key={sample.run_id} value={sample.run_id}>
                        {sample.run_id} — {sample.title}
                      </option>
                    ))}
                  </optgroup>
                ) : null;
              })}
            </select>
            <p>
              {samples.length} scenarios · one example each · all {runs.length} runs on{" "}
              <Link to="/results">Results</Link>
            </p>
          </div>
          <GuidedRun key={run.run_id} run={run} />
        </>
      )}
    </>
  );
}
