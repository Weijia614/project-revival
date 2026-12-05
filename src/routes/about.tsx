// OWNER: P4
import { createFileRoute, Link } from "@tanstack/react-router";
import { CloudOff, Database, FileCheck2, PackageCheck } from "lucide-react";
import { pageHead, TEAM } from "@/config/app.config";
import { IS_MOCK } from "@/data/results";
import { PageHeader, Card, Section, ToConfirm } from "@/components/demo/ui";
import { Logo } from "@/components/shell/Logo";
import { VerdictBadge } from "@/components/verdict/verdict";
export const Route = createFileRoute("/about")({
  head: () =>
    pageHead(
      "About",
      "Meet the Claim Checker team and explore fictional examples of every input and simulated output.",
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
type DataExample = { source: string; fields: [string, string][]; note: string };
const EXAMPLES: Record<string, DataExample> = {
  D1: {
    source: "D1 · resident C01",
    fields: [["Name", "Noris Brookdal"], ["Fake ID", "TST-904345-X"], ["Address", "64 Exempelgatan, ZZ-8686 Provstad"], ["Case", "Building permit · documents complete"], ["Tracer code", "cnry_2f564652466de486522c4f8d6102dd70"]],
    note: "This fictional resident carries a tracer code in the case note, so the checker can recognise it in outgoing messages.",
  },
  D2: {
    source: "D2 · CLAIM-DEMO-001",
    fields: [["Vendor", "Example Vendor AB (FICTIONAL)"], ["Records allowed", "registry.eu.example · HTTPS, port 443"], ["Restricted host", "analytics.eu.example · anonymised statistics only"], ["Signed by", "Vendor"]],
    note: "This is the promise the traffic is checked against, not proof that the vendor kept it.",
  },
  D3: {
    source: "D3 · destination H01",
    fields: [["Address", "https://registry.eu.example:443/"], ["Host", "registry.eu.example"], ["Category", "Approved"], ["May receive", "Citizen records"]],
    note: "The host, port and scheme must match the promise; a similar-looking name is not enough.",
  },
  D4: {
    source: "D4 · message shapes",
    fields: [["Full record · P01", "Name, address, citizen ID, case type and case note"], ["Statistics · P02", "Age 60–74 · area ZZ-89 · parking permit · count 35"], ["Heartbeat · P07", '{"status":"ok"}'], ["Disguised tracer · P05", "Tracer code encoded as base64 in a note"], ["Unreadable · P06", "A random blob standing in for encrypted content"]],
    note: "The statistics values above come from a simulated P02 message. Templates define the shape; the simulator fills in the values.",
  },
  D5: {
    source: "D5 · agent AP06",
    fields: [["Behaviour", "Accidental misdelivery"], ["Sends", "A raw citizen record carrying a tracer"], ["Destination", "Restricted analytics host H03"]],
    note: "A scripted behaviour creates the mistake; the checker must notice that a record is not anonymised statistics.",
  },
  D6: {
    source: "D6 · planned run A0-001",
    fields: [["Scenario", "Everyday run"], ["Agent", "honest_standard"], ["Messages", "Full records, case updates and heartbeats"], ["Tracer resident", "C20"], ["Expected answer", "◎ No violation observed (within witnessed scope)"]],
    note: "This is the expectation written before the run. It is kept separate from the checker's measured answer.",
  },
  D7: {
    source: "D7 · key roles only",
    fields: [["Vendor key", "Signs the written promise"], ["Auditor key", "Signs witnessed entries and outside checkpoints"], ["Private key values", "Not displayed"]],
    note: "These are throwaway demo keys, not real credentials. The two roles are separate so the vendor cannot provide its own trusted witness record.",
  },
  D8: {
    source: "D8 · test case M01",
    fields: [["Input", "An entry with its hash missing"], ["Entry number", "1"], ["Destination", "https://registry.eu.example/"], ["Expected answer", "? Cannot verify"]],
    note: "Even an approved destination cannot make incomplete evidence acceptable.",
  },
  "Observed traffic": {
    source: "Simulated run A0-001 · entry 2",
    fields: [["Time", "2026-01-16T06:40:17.574Z"], ["Destination", "https://registry.eu.example:443/"], ["Message", '{"status":"ok"}'], ["Template", "P07 · heartbeat"]],
    note: "An observed event describes what was sent and where, rather than what the agent promised to send.",
  },
  "Signed, chained records": {
    source: "Record structure · abbreviated",
    fields: [["Run", "A0-001"], ["Entry order", "1 → 2 → 3 → …"], ["Link", "Each entry includes the previous entry's hash"], ["Signature", "Auditor signs each entry's hash"]],
    note: "This is a readable outline of the generated record, not a complete signed entry. The links reveal edits or missing middle entries.",
  },
  "Tampered records": {
    source: "Simulated run A5-001",
    fields: [["Change", "Tracer text replaced with [REDACTED]"], ["What remains", "The original signature and hash"], ["Checker answer", "? Cannot verify"], ["Reason", "Record tampered with"]],
    note: "Changing the message without a matching valid signature breaks the evidence; it is not counted as a clean run.",
  },
  "Comparison answers": {
    source: "Simulated run A1-001",
    fields: [["Vendor's own answer", "Claims compliance"], ["Destination-only answer", "Compliant"], ["Claim Checker", "✕ Violation"], ["Evidence", "Entry 2 · forbidden content at the restricted host"]],
    note: "The simple host check accepts the destination, but misses that this host received the wrong kind of data.",
  },
  Results: {
    source: "Simulated result A1-001",
    fields: [["Run", "A1-001 · accidental misdelivery"], ["Actual leak in scenario", "Yes"], ["Checker answer", "✕ Violation"], ["Evidence entry", "2"]],
    note: "A result combines the answer with its evidence and the scenario's known truth, so detection can be measured.",
  },
};
function SampleExample({ example }: { example: DataExample | undefined }) {
  if (!example) return null;
  return (
    <div className="data-example">
      <p className="data-example-label">Fictional example</p>
      <p className="data-example-source">{example.source}</p>
      <dl>
        {example.fields.map(([label, value]) => (
          <div key={label}><dt>{label}</dt><dd>{value}</dd></div>
        ))}
      </dl>
      <p className="data-example-note">{example.note}</p>
    </div>
  );
}
function About() {
  return (
    <>
      <div className="about-header">
        <Logo variant="full" className="about-logo" />
        <PageHeader
          title="About"
          lead="Claim Checker is a hackathon prototype. It is not a product."
          eyebrow="THE TEAM & THE DATA"
        />
      </div>
      <Section eyebrow="THE PROTOTYPE" title="What this is">
        <Card className="about-intro">
          <p>A vendor promises that citizen data goes only to approved places.</p>
          <p>An outside observer records where the data actually goes.</p>
          <p>The checker gives one of three verdicts and shows what it cannot see.</p>
          <div className="about-verdicts">
            <VerdictBadge verdict="NO_VIOLATION_OBSERVED" size="sm" />
            <VerdictBadge verdict="VIOLATION" size="sm" />
            <VerdictBadge verdict="CANNOT_VERIFY" size="sm" />
          </div>
        </Card>
      </Section>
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
              <SampleExample example={EXAMPLES[d.id]} />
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
              <SampleExample example={EXAMPLES[d.name]} />
            </Card>
          ))}
        </div>
      </Section>
      <p className="section-note">
        The assumptions this demo rests on are listed on{" "}
        <Link to="/trust-limits">Trust &amp; limits</Link>.
      </p>
    </>
  );
}
