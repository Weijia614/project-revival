// OWNER: P4
import { createFileRoute } from "@tanstack/react-router";
import { pageHead, TEAM } from "@/config/app.config";
import { PageHeader, Card, Section, ToConfirm } from "@/components/demo/ui";

export const Route = createFileRoute("/about")({
  head: () =>
    pageHead(
      "About",
      "Meet the four-person Claim Checker team across technical, managerial, legal and design roles.",
    ),
  component: About,
});

function About() {
  return (
    <>
      <div className="about-header">
        <PageHeader
          title="About"
          eyebrow="THE TEAM"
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
    </>
  );
}
