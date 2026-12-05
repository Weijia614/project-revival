// OWNER: P2
import { createFileRoute } from "@tanstack/react-router";
import { Route as RouteIcon, Binary, Scissors, FilePenLine, Eye, FlaskConical, KeyRound } from "lucide-react";
import { pageHead, ASSUMPTIONS } from "@/config/app.config";
import { PageHeader, Section, Card, ToConfirm } from "@/components/demo/ui";
import { Disclosure } from "@/components/ui/Disclosure";

export const Route = createFileRoute("/trust-limits")({
  head: () =>
    pageHead(
      "Trust & limits",
      "Who must be trusted and the blind spots this demo shows on purpose.",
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
      <Section className="trust-section" eyebrow="THE TRUST" title="Who must be trusted">
        <aside className="trust-callout">
          <span className="trust-callout-icon"><KeyRound aria-hidden="true" /></span>
          <p>{ASSUMPTIONS.find((a) => a.id === "A-01")?.text ?? <ToConfirm />}</p>
        </aside>
      </Section>
      <Section className="trust-section" eyebrow="THE LIMITS" title="What this cannot catch" lead="These cases are planned misses. We show them on purpose.">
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
    </>
  );
}
