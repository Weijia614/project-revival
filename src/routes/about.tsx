// OWNER: P4
import { createFileRoute, Link } from "@tanstack/react-router";
import { CloudOff, Database, FileCheck2, PackageCheck } from "lucide-react";
import { pageHead, TEAM } from "@/config/app.config";
import { IS_MOCK } from "@/data/results";
import { PageHeader, Card, Section, ToConfirm } from "@/components/demo/ui";

export const Route = createFileRoute("/about")({
  head: () =>
    pageHead(
      "About",
      "Meet the Claim Checker team and the fictional data behind this hackathon prototype.",
    ),
  component: About,
});

function About() {
  return (
    <>
      <div className="about-header">
        <PageHeader
          title="About"
          lead="Claim Checker is a hackathon prototype. It is not a product."
          eyebrow="THE TEAM & THE DATA"
        />
      </div>
      <Section
        eyebrow="FOUR PEOPLE"
        title="Team"
        lead="Two technical, one managerial & legal, one design & UI."
      >
        <div className="team-grid">
          {TEAM.map((person, index) => (
            <Card key={person.role} className="team-card">
              <span className="team-role-number">P{index + 1}</span>
              <div className="team-person-name">{person.name ?? <ToConfirm>name</ToConfirm>}</div>
              <p>{person.role}</p>
            </Card>
          ))}
        </div>
      </Section>
      <Section eyebrow="THE DATA" title="Data in this demo">
        <div className="about-facts">
          <Card className="about-fact">
            <Database aria-hidden="true" />
            <h3>All fictional</h3>
            <p>Every resident, host and log.</p>
          </Card>
          <Card className="about-fact">
            <FileCheck2 aria-hidden="true" />
            <h3>Validated input</h3>
            <p>Unreadable data fails closed.</p>
          </Card>
          <Card className="about-fact">
            <CloudOff aria-hidden="true" />
            <h3>No live services</h3>
            <p>Nothing is called at runtime.</p>
          </Card>
          <Card className="about-fact">
            <PackageCheck aria-hidden="true" />
            <h3>Bundled data</h3>
            <p>
              {IS_MOCK
                ? "The mock file contains planned expectations."
                : "The page reads the saved simulation output."}
            </p>
          </Card>
        </div>
      </Section>
      <p className="section-note">
        The assumptions this demo rests on are listed on{" "}
        <Link to="/trust-limits">Trust &amp; limits</Link>.
      </p>
    </>
  );
}
