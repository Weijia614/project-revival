// OWNER: P4
import { createFileRoute } from "@tanstack/react-router";
import { Fingerprint, Eye, BookOpen } from "lucide-react";
import { pageHead } from "@/config/app.config";
import { PageHeader, Card, Section } from "@/components/demo/ui";
import { FlowDiagram } from "@/components/demo/FlowDiagram";
import { DeploymentGuide } from "@/components/demo/DeploymentGuide";
export const Route = createFileRoute("/how-it-works")({
  head: () =>
    pageHead(
      "How it works",
      "Proposed sandbox, buyer-hosted, vendor and attested deployments for Claim Checker, and how the evidence is kept separate.",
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
            Made-up residents carry unique codes. If one turns up where it should not, there is
            something to investigate.
          </p>
        </Card>
        <Card className="step-card">
          <span className="step-number">02 / WATCH THE JOURNEY</span>
          <Eye aria-hidden="true" />
          <h2>2. An outside observer</h2>
          <p>
            A camera on the loading dock, run by the inspector, not the company. Here the witness is
            simulated.
          </p>
        </Card>
        <Card className="step-card">
          <span className="step-number">03 / KEEP THE EVIDENCE</span>
          <BookOpen aria-hidden="true" />
          <h2>3. A sealed record</h2>
          <p>
            A numbered ledger: tearing out a page leaves a visible gap. An outside copy shows whether
            the end was cut off.
          </p>
          </Card>
        </div>
      </Section>
      <Section eyebrow="THE FLOW" title="How the pieces fit">
        <FlowDiagram />
      </Section>
      <Section
        eyebrow="THE DEPLOYMENT PROPOSAL"
        title="Where the agent and witness would run"
        lead="The vendor’s agent does the work; the independent witness watches outgoing calls. It does not inspect the data store."
      >
        <DeploymentGuide />
      </Section>
      <Section eyebrow="THE INDEPENDENCE" title="Keep the evidence separate">
        <div className="three-grid">
          <Card>
            <h3>Evidence storage</h3>
            <p>Proposed: an auditor-owned, write-once store. The witness can add records but not rewrite them. No cloud storage is connected to this demo.</p>
          </Card>
          <Card>
            <h3>Keys and checkpoints</h3>
            <p>The auditor holds the signing keys, not the vendor. Small signed checkpoints keep the log’s length and last hash outside it.</p>
          </Card>
          <Card>
            <h3>Private tracer registry</h3>
            <p>Only buyer and auditor know which values mark test records. This site shows saved results, not live checks.</p>
          </Card>
        </div>
      </Section>
    </>
  );
}
