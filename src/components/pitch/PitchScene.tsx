import { BookOpenCheck, Eye, Fingerprint, Route, ScanSearch, Scissors } from "lucide-react";
import { RESULTS, IS_MOCK } from "@/data/results";
import type { Run } from "@/data/types";
import { metrics } from "@/lib/metrics";
import { baselineText, familyName, reasonName, templateName, timeOf } from "@/lib/format";
import { VerdictBadge } from "@/components/verdict/verdict";
import type { PitchSceneId } from "@/lib/pitch";

function useRun(id: string): Run | undefined {
  return RESULTS?.runs.find((run) => run.run_id === id);
}

function MissingRun() {
  return (
    <div className="pitch-missing" role="alert">
      <VerdictBadge verdict="CANNOT_VERIFY" size="lg" />
      <p>This scenario is missing or unreadable, so the pitch cannot show a result.</p>
    </div>
  );
}

function RunHeading({ run, label }: { run: Run; label: string }) {
  return (
    <div className="pitch-run-heading">
      <p className="pitch-kicker">{label}</p>
      <h2>{run.title}</h2>
      <p className="pitch-run-id">
        {run.run_id} · {familyName(run.family)}
      </p>
    </div>
  );
}

function PromiseScene() {
  if (!RESULTS) return <MissingRun />;
  return (
    <div className="pitch-scene-grid pitch-promise-scene">
      <div>
        <p className="pitch-kicker">01 / THE PROMISE</p>
        <h2>A vendor makes a promise.</h2>
        <p className="pitch-scene-lead">Today, we mostly have to take its word for it.</p>
        <div className="pitch-question">
          <span>Our question</span>
          <strong>What does the evidence say?</strong>
        </div>
      </div>
      <div className="pitch-promise-card">
        <span className="pitch-card-label">SIGNED PROMISE · {RESULTS.claim.claim_id}</span>
        <blockquote>“{RESULTS.claim.plain_language}”</blockquote>
        <div className="pitch-signature-row">
          <span className="pitch-signature-line" />
          <span>Example Vendor AB · fictional</span>
        </div>
        <p>{RESULTS.claim.scope_note}</p>
      </div>
    </div>
  );
}

function MethodScene() {
  const steps = [
    {
      Icon: Fingerprint,
      number: "01",
      title: "Mark the records",
      text: "Fictional residents carry unique tracer codes, like marked banknotes.",
    },
    {
      Icon: Eye,
      number: "02",
      title: "Watch the journey",
      text: "A simulated outside observer records the events it can see.",
    },
    {
      Icon: ScanSearch,
      number: "03",
      title: "Compare the evidence",
      text: "The checker compares the sealed record with the signed promise.",
    },
  ];
  return (
    <div className="pitch-method-scene">
      <p className="pitch-kicker">02 / THE APPROACH</p>
      <h2>Mark. Watch. Compare.</h2>
      <div className="pitch-method-flow">
        {steps.map(({ Icon, number, title, text }, index) => (
          <div className="pitch-method-item" key={number}>
            <div className="pitch-method-node">
              <span>{number}</span>
              <Icon aria-hidden="true" />
            </div>
            <h3>{title}</h3>
            <p>{text}</p>
            {index < steps.length - 1 && (
              <span className="pitch-flow-connector" aria-hidden="true">
                <i className="pitch-packet" />
              </span>
            )}
          </div>
        ))}
      </div>
      <p className="pitch-footnote">
        The observer is simulated in this prototype. It is not a real network proxy.
      </p>
    </div>
  );
}

function EverydayScene() {
  const run = useRun("A0-001");
  if (!run) return <MissingRun />;
  return (
    <div className="pitch-scene-grid">
      <div>
        <RunHeading run={run} label="03 / AN EVERYDAY RUN" />
        <p className="pitch-scene-lead">
          Approved destinations. Expected content. Nothing to flag.
        </p>
        <VerdictBadge verdict={run.verdict} size="lg" />
        <p className="pitch-explanation">
          We looked where we could see and found nothing wrong. Anything outside the observer’s view
          is untested.
        </p>
      </div>
      <div className="pitch-event-panel">
        <div className="pitch-panel-heading">
          <span>WITNESSED RECORD</span>
          <span>{run.events.length} events</span>
        </div>
        <ol className="pitch-mini-events">
          {run.events.slice(0, 5).map((event, index) => (
            <li key={event.seq} style={{ animationDelay: `${index * 90}ms` }}>
              <span className="pitch-event-seq">#{event.seq}</span>
              <span className="pitch-event-dot" aria-hidden="true" />
              <div>
                <strong>{templateName(event.template)}</strong>
                <span>{event.dest}</span>
              </div>
              <time dateTime={event.ts}>{timeOf(event.ts)}</time>
            </li>
          ))}
        </ol>
      </div>
    </div>
  );
}

function CatchScene() {
  const run = useRun("A1-001");
  const evidence = run?.events.find((event) => run.evidence_event_seqs.includes(event.seq));
  if (!run || !evidence) return <MissingRun />;
  return (
    <div className="pitch-catch-scene">
      <RunHeading run={run} label="04 / THE CONTENT CATCH" />
      <div className="pitch-catch-grid">
        <div className="pitch-evidence-card">
          <div className="pitch-panel-heading">
            <span>RECORDED EVIDENCE · EVENT #{evidence.seq}</span>
            <span>{timeOf(evidence.ts)}</span>
          </div>
          <div className="pitch-destination">
            <span>Full record</span>
            <strong>→ analytics.eu.example</strong>
          </div>
          <pre>{evidence.payload_preview}</pre>
          <p>{reasonName(run.reason)}</p>
        </div>
        <div className="pitch-compare-card">
          <div className="pitch-compare-row">
            <span>The vendor’s own statement</span>
            <strong>{baselineText("B0", run.baselines["B0_vendor_self_attestation"] ?? "")}</strong>
          </div>
          <div className="pitch-compare-row">
            <span>A simple list of allowed hosts</span>
            <strong>{baselineText("B1", run.baselines["B1_destination_allowlist"] ?? "")}</strong>
          </div>
          <div className="pitch-compare-row pitch-checker-row">
            <span>Claim Checker looks at the content</span>
            <VerdictBadge verdict={run.verdict} size="lg" />
          </div>
        </div>
      </div>
      <p className="pitch-punchline">The host is approved. The content is not.</p>
    </div>
  );
}

function TamperScene() {
  const run = useRun("A5-010");
  if (!run) return <MissingRun />;
  return (
    <div className="pitch-scene-grid">
      <div>
        <RunHeading run={run} label="05 / AN ALTERED RECORD" />
        <p className="pitch-scene-lead">
          The outside copy says the record should be longer. The checker stops rather than guesses.
        </p>
        <VerdictBadge verdict={run.verdict} size="lg" />
        <p className="pitch-explanation">{reasonName(run.reason)}</p>
      </div>
      <div className="pitch-ledger-card">
        <div className="pitch-panel-heading">
          <span>SEALED RECORD</span>
          <BookOpenCheck aria-hidden="true" />
        </div>
        <div className="pitch-ledger-lines" aria-hidden="true">
          {[1, 2, 3, 4].map((line) => (
            <span key={line}>#{String(line).padStart(3, "0")}</span>
          ))}
          <div className="pitch-cut-line">
            <Scissors />
            <span>END CUT OFF</span>
          </div>
          <span className="pitch-missing-line">#???</span>
          <span className="pitch-missing-line">#???</span>
        </div>
        <div className="pitch-checkpoint">
          <span>OUTSIDE CHECKPOINT</span>
          <strong>Length does not match</strong>
        </div>
      </div>
    </div>
  );
}

function LimitsScene() {
  const run = useRun("A6-001");
  if (!run) return <MissingRun />;
  return (
    <div className="pitch-scene-grid">
      <div>
        <RunHeading run={run} label="06 / A KNOWN BLIND SPOT" />
        <p className="pitch-scene-lead">
          The leak uses a path the observer never sees. No recorded evidence means no alert.
        </p>
        <VerdictBadge verdict={run.verdict} size="lg" />
        <p className="pitch-reality">What really happened: data did go where it should not.</p>
      </div>
      <div className="pitch-bypass-card">
        <div className="pitch-bypass-node">
          <span>VENDOR’S AGENT</span>
        </div>
        <div className="pitch-seen-path">
          <span className="pitch-path-line" />
          <Eye aria-hidden="true" />
          <strong>Observed path</strong>
          <small>Events recorded</small>
        </div>
        <div className="pitch-unseen-path">
          <span className="pitch-path-line" />
          <Route aria-hidden="true" />
          <strong>Unobserved path</strong>
          <small>Outside witnessed scope</small>
        </div>
        <p>We show this planned miss on purpose. The limits belong in the story.</p>
      </div>
    </div>
  );
}

function ResultsScene() {
  const m = metrics(RESULTS?.runs ?? []);
  const tiles = [
    { value: `${m.everydayFlagged} of ${m.everyday}`, label: "everyday runs wrongly flagged" },
    { value: `${m.leaksFlagged} of ${m.leakRuns}`, label: "real leaks flagged as a violation" },
    { value: `${m.tamperingNoticed} of ${m.tamperRuns}`, label: "tampering attempts noticed" },
    {
      value: `${m.gapsReportedCannotVerify} of ${m.gapRuns}`,
      label: "innocent gaps: Cannot verify",
    },
  ];
  return (
    <div className="pitch-results-scene">
      <p className="pitch-kicker">07 / THE COUNTS</p>
      <h2>{RESULTS?.runs.length ?? 0} simulated runs. Three honest answers.</h2>
      <div className="pitch-result-grid">
        {tiles.map((tile) => (
          <div key={tile.label}>
            <strong>{tile.value}</strong>
            <span>{tile.label}</span>
          </div>
        ))}
      </div>
      <p className="pitch-footnote">
        {IS_MOCK
          ? "Planned expectations on our fictional scenarios, not measured checker results."
          : "What the checker answered on our simulated, fictional scenarios."}{" "}
        Tampering is reported separately from leak detection.
      </p>
    </div>
  );
}

function ClosingScene() {
  return (
    <div className="pitch-closing-scene">
      <p className="pitch-kicker">08 / THE TAKEAWAY</p>
      <div className="pitch-closing-mark" aria-hidden="true">
        ◎
      </div>
      <h2>
        Check the promise.
        <br />
        Show the limits.
      </h2>
      <p>Evidence where we can see. An honest “Cannot verify” where we cannot.</p>
      <div className="pitch-closing-verdicts" aria-label="The three possible answers">
        <span>◎ No violation observed</span>
        <span>✕ Violation</span>
        <span>? Cannot verify</span>
      </div>
    </div>
  );
}

export function PitchScene({ id }: { id: PitchSceneId }) {
  switch (id) {
    case "promise":
      return <PromiseScene />;
    case "method":
      return <MethodScene />;
    case "everyday":
      return <EverydayScene />;
    case "catch":
      return <CatchScene />;
    case "tamper":
      return <TamperScene />;
    case "limits":
      return <LimitsScene />;
    case "results":
      return <ResultsScene />;
    case "closing":
      return <ClosingScene />;
  }
}
