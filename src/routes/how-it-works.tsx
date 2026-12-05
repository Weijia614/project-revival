// OWNER: P4
import { createFileRoute } from "@tanstack/react-router";
import { pageHead } from "@/config/app.config";
import { PageHeader, Section } from "@/components/demo/ui";
import { FlowDiagram } from "@/components/demo/FlowDiagram";
import { DeploymentGuide } from "@/components/demo/DeploymentGuide";
export const Route = createFileRoute("/how-it-works")({
  head: () =>
    pageHead(
      "How it works",
      "Proposed sandbox, buyer-hosted, vendor and attested deployments for Claim Checker, and how the witnessed record is checked.",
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
    </>
  );
}
