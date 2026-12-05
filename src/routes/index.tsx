// OWNER: P4
import { createFileRoute } from "@tanstack/react-router";
import { APP, pageHead } from "@/config/app.config";
import { PageHeader, Callout, Section, NextLink } from "@/components/demo/ui";
import { ClaimCard, VerdictLegend } from "@/components/verdict/verdict";
import { Logo } from "@/components/shell/AppShell";
export const Route = createFileRoute("/")({
  head: () =>
    pageHead(
      APP.name,
      "A fictional demo of checking a vendor’s promise against recorded evidence, with the limits in plain sight.",
    ),
  component: Overview,
});
function Overview() {
  return (
    <>
      <div className="overview-intro">
        <div className="overview-heading">
          <PageHeader title={APP.name} lead={APP.tagline} eyebrow="EVIDENCE, NOT JUST A PROMISE" />
        </div>
        <div className="scope-stamp" aria-hidden="true">
          <Logo />
          <span>WITHIN WITNESSED SCOPE</span>
        </div>
      </div>
      <Callout title="The problem in one sentence">
        A company says it only sends your data to approved places. Today we mostly have to take its
        word for it.
      </Callout>
      <Section title="The promise we check">
        <ClaimCard />
      </Section>
      <Section
        title="Three possible answers"
        lead="What the evidence says — and what it cannot tell us."
      >
        <VerdictLegend />
      </Section>
      <Section title="Where to go next">
        <div className="three-grid">
          <NextLink
            to="/how-it-works"
            title="How it works"
            description="Follow a record from the promise to the checker."
            number="01 · THE APPROACH"
          />
          <NextLink
            to="/scenarios"
            title="Scenarios"
            description="Pick a run. Look at the evidence. See the answer."
            number="02 · THE EVIDENCE"
          />
          <NextLink
            to="/trust-limits"
            title="Trust & limits"
            description="See who we rely on, and what the checker misses."
            number="03 · THE BOUNDARIES"
          />
        </div>
      </Section>
    </>
  );
}
