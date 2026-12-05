import { VERDICTS, type Verdict } from "@/config/app.config";
import { safeVerdict } from "@/data/validate";
import { RESULTS } from "@/data/results";
import type { Run, Event } from "@/data/types";
import { baselineName, baselineText, templateName, timeOf } from "@/lib/format";
import { Card, EmptyState } from "@/components/demo/ui";
import { cn } from "@/lib/utils";
import { Disclosure } from "@/components/ui/Disclosure";
export function VerdictBadge({
  verdict,
  size = "md",
}: {
  verdict: unknown;
  size?: "sm" | "md" | "lg";
}) {
  const key = safeVerdict(verdict);
  const item = VERDICTS[key];
  return (
    <span className={cn("verdict-badge", `verdict-${key}`, `verdict-${size}`)}>
      <span className="verdict-symbol" aria-hidden="true">
        {item.symbol}
      </span>
      <span>{item.label}</span>
    </span>
  );
}
export function VerdictLegend() {
  return (
    <div className="verdict-grid">
      {(Object.keys(VERDICTS) as Verdict[]).map((key) => (
        <Card key={key} className="verdict-card">
          <div className={cn("answer-symbol", `answer-${key}`)} aria-hidden="true">
            {VERDICTS[key].symbol}
          </div>
          <VerdictBadge verdict={key} />
          <p>{VERDICTS[key].explain}</p>
        </Card>
      ))}
    </div>
  );
}
export function ClaimCard() {
  return (
    <div className="claim-block">
      <div className="claim-label">
        <span className="eyebrow">THE SIGNED PROMISE</span>
        <span className="claim-mark" aria-hidden="true">
          “
        </span>
      </div>
      {RESULTS ? (
        <>
          <blockquote>{RESULTS.claim.plain_language}</blockquote>
          <div className="claim-bottom">
            <p>{RESULTS.claim.scope_note}</p>
            <span className="mono">
              {RESULTS.claim.claim_id} · v{RESULTS.claim.claim_version}
            </span>
          </div>
        </>
      ) : (
        <>
          <blockquote>Cannot verify</blockquote>
          <p>The promise is missing or unreadable.</p>
        </>
      )}
    </div>
  );
}
export function EventTimeline({ events, evidence = [] }: { events: Event[]; evidence?: number[] }) {
  if (!events.length) return <EmptyState>No events recorded for this run</EmptyState>;
  return (
    <ol className="event-timeline">
      {events.map((event) => {
        const flagged = event.flagged || evidence.includes(event.seq);
        return (
          <li key={event.seq} className={flagged ? "event-evidence" : ""}>
            <div className="event-index mono">#{event.seq}</div>
            <div className="event-content">
              <div className="event-top">
                <time className="mono" dateTime={event.ts}>
                  {timeOf(event.ts)}
                </time>
                <span>{templateName(event.template)}</span>
                {flagged && <strong className="evidence-tag">✕ Evidence</strong>}
              </div>
              <p className="event-dest">
                <span aria-hidden="true">↗ </span>
                <span className="mono">{event.dest}</span>
              </p>
              <Disclosure title="Payload preview" defaultOpen={flagged}>
                <pre>{event.payload_preview}</pre>
              </Disclosure>
            </div>
          </li>
        );
      })}
    </ol>
  );
}
export function BaselineCompare({ run }: { run: Run }) {
  return (
    <section className="baseline">
      <h3>What each approach would say about this run</h3>
      <dl>
        {Object.entries(run.baselines).map(([key, value]) => (
          <div className="baseline-row" key={key}>
            <dt>{baselineName(key)}</dt>
            <dd>{baselineText(key, value)}</dd>
          </div>
        ))}
        <div className="baseline-row checker-row">
          <dt>Claim Checker</dt>
          <dd>
            <VerdictBadge verdict={run.verdict} size="sm" />
          </dd>
        </div>
        <div className="baseline-row reality-row">
          <dt>What really happened in this simulation</dt>
          <dd>
            {run.ground_truth_violation ? "Data did go where it should not" : "Nothing went wrong"}
          </dd>
        </div>
      </dl>
    </section>
  );
}
