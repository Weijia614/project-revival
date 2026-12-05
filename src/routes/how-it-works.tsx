// OWNER: P4
import { createFileRoute } from "@tanstack/react-router";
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
