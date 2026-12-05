// OWNER: P2
import { createFileRoute } from "@tanstack/react-router";
import { Route as RouteIcon, Binary, Scissors, FilePenLine, Eye, FlaskConical } from "lucide-react";
import { pageHead, ASSUMPTIONS } from "@/config/app.config";
import { PageHeader, Callout, Section, Card, AssumptionsList, ToConfirm } from "@/components/demo/ui";
import { Disclosure } from "@/components/ui/Disclosure";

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
    text: "The witness can read message content. In the proposed buyer-hosted model, the auditor would usually receive only small checkpoints, with raw messages shared only when needed. Access and retention still need review.",
    Icon: Eye,
  },
  {
    title: "Only a simulation",
    text: "Fictional data, scripted agents and readable traffic. Real encrypted traffic is harder to inspect.",
    Icon: FlaskConical,
  },
];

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
      <Section title="What this cannot catch" lead="These cases are planned misses. We show them on purpose.">
        <div className="limit-grid">
          {limits.map(({ title, text, Icon }) => (
            <Card key={title} className="limit-card">
              <Disclosure
                title={
                  <span className="limit-card-title">
                    <Icon aria-hidden="true" />
                    <span>{title}</span>
                  </span>
                }
              >
                <p>{text}</p>
              </Disclosure>
            </Card>
          ))}
        </div>
      </Section>
      <Section eyebrow="BEFORE REAL USE" title="A test environment is not production">
        <div className="limit-grid">
          <Card>
            <h3>Keep test cases from triggering real actions</h3>
            <p>Start in an isolated sandbox. Production test records need buyer approval and quarantine so they cannot trigger payments, letters or notifications. Data-protection and legal review would be needed.</p>
          </Card>
          <Card>
            <h3>A vendor could recognise the tracers</h3>
            <p>The sample’s cnry_ codes, TST- IDs and synthetic labels are easy to spot. Canary-aware behaviour (A7) is untested and not included in the accuracy results. Never replace fictional records with real people’s data.</p>
            <p>A future test could use approved fictional formats, vary insertion times and compare traffic patterns for marked and unmarked cases. Suitable reserved ID ranges would need checking first.</p>
          </Card>
          <Card>
            <h3>Coverage needs independent evidence</h3>
            <p>Vendor-hosted software cannot prove its own witness sees everything. The proposed gateway and firewall comparison has not been tested here; unseen routes and later software changes remain risks.</p>
          </Card>
        </div>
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
