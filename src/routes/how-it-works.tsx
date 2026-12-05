// OWNER: P4
import { createFileRoute } from "@tanstack/react-router";
import { Fingerprint, Eye, BookOpen } from "lucide-react";
import { pageHead } from "@/config/app.config";
import { PageHeader, Card, Callout, Section } from "@/components/demo/ui";
import { FlowDiagram } from "@/components/demo/FlowDiagram";
export const Route = createFileRoute("/how-it-works")({
  head: () =>
    pageHead(
      "How it works",
      "Tracer records, a simulated outside observer and a sealed record: the three pieces of the Claim Checker demo.",
    ),
  component: HowItWorks,
});
function HowItWorks() {
  return (
    <>
      <PageHeader
        title="How it works"
        lead="A promise is only the start. We compare it with what an outside observer actually sees."
        eyebrow="THE APPROACH"
      />
      <Section eyebrow="THE THREE PIECES" title="Trace, observe and seal the record">
        <div className="three-grid">
          <Card className="step-card">
          <span className="step-number">01 / MARK THE RECORDS</span>
          <Fingerprint aria-hidden="true" />
          <h2>1. Tracer records</h2>
          <p>
            Made-up residents have unique codes, like marked banknotes. If one of those codes turns
            up where it should not, there is something to investigate.
          </p>
        </Card>
        <Card className="step-card">
          <span className="step-number">02 / WATCH THE JOURNEY</span>
          <Eye aria-hidden="true" />
          <h2>2. An outside observer</h2>
          <p>
            Like a camera on the loading dock, run by the inspector, not the company. It records the
            events it can see. Here, the witness is simulated.
          </p>
        </Card>
        <Card className="step-card">
          <span className="step-number">03 / KEEP THE EVIDENCE</span>
          <BookOpen aria-hidden="true" />
          <h2>3. A sealed record</h2>
          <p>
            Like a numbered ledger: tearing out a page leaves a visible gap. An outside copy helps
            show whether the end of the record has been cut off.
          </p>
          </Card>
        </div>
      </Section>
      <Section eyebrow="THE FLOW" title="How the pieces fit">
        <FlowDiagram />
      </Section>
      <Section eyebrow="THE ANSWER" title="From evidence to an answer">
        <Callout title="Then the checker compares">
          The signed promise is compared with the recorded evidence, giving one of three answers.
          “Cannot verify” is never treated as a pass.
        </Callout>
      </Section>
    </>
  );
}
