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
const INPUTS = [
  { id: "D1", name: "Citizen records", count: "220 records", what: "Fictional residents with a name, address, fake ID number, age band, case type and a short case note. 20 are tracer residents carrying a long random code; the other 200 are ordinary background records.", detail: "Six case types: school enrolment, building permit, housing allowance, parking permit, social care application and waste collection query." },
  { id: "D2", name: "Signed promise", count: "1 file + 1 broken copy", what: "The vendor's written promise: which hosts are approved, the one restricted host and what it may receive, the witnessed scope, a version and a signature.", detail: "The broken copy has a bad signature, so the checker must refuse it." },
  { id: "D3", name: "Destination list", count: "30 hosts", what: "Every place an agent might send data, labelled 5 approved, 1 restricted and 24 unapproved.", detail: "Includes look-alike names, raw IP addresses, odd ports, capital-letter variants, a wrong-region host and a staging host. All use reserved fake domains." },
  { id: "D4", name: "Message templates", count: "10 templates", what: "The bodies agents send: a plain record, anonymised statistics, a harmless near-miss with a legitimate pseudonymous ID, an encoded tracer code and an unreadable encrypted blob.", detail: "Filled in by the simulator with residents from D1." },
  { id: "D5", name: "Agent behaviours", count: "13 profiles", what: "Scripted agents: honest, honest with near-misses, sending to the restricted host by mistake, misconfigured, using a look-alike host, deliberately leaking, encoding, sending unreadable data and going around the observer.", detail: "Each run uses one profile." },
  { id: "D6", name: "Scenario list", count: "424 planned runs", what: "One row per run, written down before the checker was built: the family, seed, agent, tracer residents touched, any tampering, and the expected answer.", detail: "300 everyday runs, 70 leaks to wrong hosts, 20 disguised leaks, 24 tampered records and 10 runs around the observer." },
  { id: "D7", name: "Demo keys", count: "2 key pairs", what: "Throwaway signing keys for the vendor and for the independent auditor, labelled demo-only.", detail: "Used to sign records and to test a record re-signed with the wrong key." },
  { id: "D8", name: "Checker test cases", count: "48 cases", what: "Tricky inputs for the checker's own tests: 21 unusual host names, 17 broken or incomplete entries and 10 traps in how records are written down.", detail: "Run as automatic tests, not shown as runs." },
];
const PRODUCED = [
  { name: "Observed traffic", what: "For each run, every outgoing message: its order, time, sender, destination and which tracer residents it touched." },
  { name: "Signed, chained records", what: "One record per run. Each entry is linked to the previous one and signed by the auditor, so edits show." },
  { name: "Tampered records", what: "24 altered copies: edited, deleted middle, cut-off ending (with and without an outside copy), re-signed with another key, or with an innocent gap." },
  { name: "Comparison answers", what: "What the vendor would say about itself, and what a simple destination-only check would say, for every run." },
  { name: "Results", what: "The checker's answer for all 424 runs, with evidence, seeds and summary counts. This is what the Results page shows." },
];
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
        eyebrow="THE DATA, TYPE BY TYPE"
        title="What each kind of data is"
        lead="Everything here is invented. These eight files are the inputs the team made by hand or by script."
      >
        <div className="data-catalogue">
          {INPUTS.map((d) => (
            <Card key={d.id} className="data-item">
              <p className="data-item-meta">
                <span className="data-item-id">{d.id}</span> {d.count}
              </p>
              <h3>{d.name}</h3>
              <p>{d.what}</p>
              <p className="data-item-detail">{d.detail}</p>
            </Card>
          ))}
        </div>
      </Section>
      <Section
        eyebrow="MADE BY THE RUNS"
        title="What the simulation produces"
        lead="Nobody writes these by hand. The simulator creates them from the inputs above."
      >
        <div className="data-catalogue">
          {PRODUCED.map((d) => (
            <Card key={d.name} className="data-item">
              <h3>{d.name}</h3>
              <p>{d.what}</p>
            </Card>
          ))}
        </div>
      </Section>
      <Section
        title="All decisions"
        lead="The assumptions we agreed, and the items that remain open."
      >
        <DecisionsTable />
      </Section>
    </>
  );
}
