// OWNER: P2
import { createFileRoute } from "@tanstack/react-router";
import { Route as RouteIcon, Binary, Scissors, FilePenLine, Eye, FlaskConical } from "lucide-react";
import { pageHead, ASSUMPTIONS, VERDICTS, type Verdict } from "@/config/app.config";
import { RESULTS } from "@/data/results";
import {
  PageHeader,
  Callout,
  Section,
  Card,
  DataTable,
  AssumptionsList,
  ToConfirm,
} from "@/components/demo/ui";
export const Route = createFileRoute("/trust-limits")({
  head: () =>
    pageHead(
      "Trust & limits",
      "Who must be trusted, known blind spots, and the assumptions the Claim Checker demo rests on.",
    ),
  component: TrustLimits,
});
const limits = [
  {
    title: "Going around the observer",
    text: "Data sent on a path the observer cannot see never reaches the record. No recorded evidence means the checker cannot spot that leak.",
    Icon: RouteIcon,
  },
  {
    title: "Disguised data",
    text: "A vendor could adapt to what the checker looks for. The checker now decodes common encodings (base64, hex), but encryption or a new disguise can still hide the tracer records.",
    Icon: Binary,
  },
  {
    title: "Cutting off the end of the record",
    text: "The log looks intact unless an outside party holds a signed copy of its length and last entry.",
    Icon: Scissors,
  },
  {
    title: "Rewriting the whole record",
    text: "This is possible if the vendor holds the signing key. The vendor must not hold the auditor’s keys.",
    Icon: FilePenLine,
  },
  {
    title: "The observer sees real data",
    text: "The auditor sees plaintext data — data it can read. It should see as little as possible.",
    Icon: Eye,
  },
  {
    title: "Only a simulation",
    text: "Fictional data, scripted agents and readable traffic. Real encrypted traffic is harder to inspect.",
    Icon: FlaskConical,
  },
];
const attempts = [
  {
    id: "base64_canary",
    tried: "Hid a tracer token in encoded text",
    shows: "Caught after the checker learned to decode encoded text. Other disguises may still slip past.",
  },
  {
    id: "truncate_tail_no_checkpoint",
    tried: "Cut off the end of the log with no outside copy",
    shows: "The end can disappear without a visible gap.",
  },
  {
    id: "rewrite_vendor_key",
    tried: "Rewrote the whole log with the vendor’s key",
    shows: "Caught: the checker now refuses any record not signed by the independent auditor.",
  },
  {
    id: "witness_bypass",
    tried: "Sent data on a path the observer cannot see",
    shows: "The checker only sees the observer’s record.",
  },
  {
    id: "red-team-1",
    tried: "Red-team round 1: nine disguised tracer tokens and a re-ordered record",
    said: "✕ Violation or ? Cannot verify in 10 of 10 attacks, after the blue-team fixes (8 of 10 slipped past before)",
    shows: "Capital letters, invisible characters, look-alike letters, web-style encoding, reversed or split tokens are now undone before checking.",
  },
  {
    id: "red-team-2",
    tried: "Red-team round 2: data hidden in numbers, or compressed and encrypted",
    said: "◎ No violation observed in 2 of 2 attacks",
    shows: "Still a blind spot: a determined vendor can hide data in harmless-looking values.",
  },
];
function AttemptVerdicts({ subfamily }: { subfamily: string }) {
  const runs = RESULTS?.runs.filter((r) => r.subfamily === subfamily) ?? [];
  if (!runs.length) return <ToConfirm>after the run</ToConfirm>;
  return (
    <>
      {(Object.keys(VERDICTS) as Verdict[]).map((v) => {
        const n = runs.filter((r) => r.verdict === v).length;
        return n > 0 ? (
          <p key={v}>
            {VERDICTS[v].symbol} {VERDICTS[v].label} in {n} of {runs.length} runs on our scenarios
          </p>
        ) : null;
      })}
    </>
  );
}
function TrustLimits() {
  return (
    <>
      <PageHeader
        title="Trust & limits"
        lead="Checking moves trust to the observer. Here is who must be trusted and what this cannot catch."
        eyebrow="THE BOUNDARIES"
      />
      <Section eyebrow="THE TRUST" title="Who must be trusted">
        <Callout tone="warn">
          {ASSUMPTIONS.find((a) => a.id === "A-01")?.text ?? <ToConfirm />}
        </Callout>
      </Section>
      <Section
        title="What this cannot catch"
        lead="These cases are planned misses. We show them on purpose."
      >
        <div className="limit-grid">
          {limits.map(({ title, text, Icon }) => (
            <Card key={title} className="limit-card">
              <Icon aria-hidden="true" />
              <div>
                <h3>{title}</h3>
                <p>{text}</p>
              </div>
            </Card>
          ))}
        </div>
      </Section>
      <Section
        title="Bypass attempts"
        lead="Only runs present in the data file have answers. Other attempts are still open."
      >
        <DataTable
          caption="Bypass attempts and the limits they show on our scenarios"
          rowKey={(r) => r.id}
          rows={attempts}
          columns={[
            { key: "tried", label: "What we tried", render: (r) => r.tried },
            {
              key: "said",
              label: "What the checker said",
              render: (r) =>
                "said" in r ? r.said : <AttemptVerdicts subfamily={r.id} />,
            },
            { key: "shows", label: "What it shows", render: (r) => r.shows || <ToConfirm /> },
          ]}
        />
      </Section>
      <Section
        eyebrow="THE ASSUMPTIONS"
        title="Assumptions"
        lead="What this demo takes as given, in one place. If one of them is wrong, the answers above change."
      >
        <AssumptionsList />
      </Section>
    </>
  );
}
