// OWNER: P4
import { createFileRoute } from "@tanstack/react-router";
import { pageHead, TEAM } from "@/config/app.config";
import { RESULTS, IS_MOCK } from "@/data/results";
import { PageHeader, Card, Section, DecisionsTable, ToConfirm } from "@/components/demo/ui";
export const Route = createFileRoute("/about")({
  head: () =>
    pageHead(
      "About",
      "Meet the four-person Claim Checker team and see the fictional data and decisions behind the hackathon prototype.",
    ),
  component: About,
});
function About() {
  return (
    <>
      <PageHeader
        title="About"
        lead="Claim Checker is a hackathon prototype. It is not a product."
        eyebrow="THE TEAM & THE DATA"
      />
      <div className="about-grid">
        <Card>
          <h2>Team</h2>
          <ul className="team-list">
            {TEAM.map((person) => (
              <li key={person.role}>
                {person.name ?? <ToConfirm>name</ToConfirm>}
                <p>{person.role}</p>
              </li>
            ))}
          </ul>
        </Card>
        <Card className="about-data">
          <h2>Data in this demo</h2>
          <p>
            Every resident, host and log is fictional.{" "}
            {IS_MOCK
              ? "The verdicts in the mock file are planned expectations, not measured results."
              : "Each run was simulated from the sample data and judged by the checker; the answers shown are its output on those simulated runs."}
          </p>
          <p>No live services are called. The demo reads its bundled data, not a live feed.</p>
          <dl>
            <div>
              <dt>Data marker</dt>
              <dd>SYNTHETIC</dd>
            </div>
            <div>
              <dt>Schema</dt>
              <dd>{RESULTS?.schema_version ?? <ToConfirm />}</dd>
            </div>
            <div>
              <dt>Seed</dt>
              <dd>{RESULTS?.run_metadata.seed ?? <ToConfirm />}</dd>
            </div>
            <div>
              <dt>Build</dt>
              <dd>{RESULTS?.run_metadata.commit_hash ?? <ToConfirm />}</dd>
            </div>
          </dl>
        </Card>
      </div>
      <Section
        title="All decisions"
        lead="The assumptions we agreed, and the items that remain open."
      >
        <DecisionsTable />
      </Section>
    </>
  );
}
