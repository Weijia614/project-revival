// Presentation-only summary of the deployment proposal. The demo itself runs the
// agent and the witness in the browser; none of the options below is deployed.
import { FlaskConical, Building2, Cloud, ShieldCheck } from "lucide-react";

const options = [
  {
    id: "sandbox",
    label: "Sandbox",
    Icon: FlaskConical,
    agent: "Test copy of the vendor's software, run by the auditor",
    witness: "Auditor gateway behind a firewall",
    strength: "Most control over the test",
    status: "Proposed first",
  },
  {
    id: "buyer",
    label: "Buyer-hosted",
    Icon: Building2,
    agent: "Vendor software, run in the buyer's account",
    witness: "Buyer gateway; the auditor signs checkpoints",
    strength: "The buyer controls the network",
    status: "Preferred for production",
  },
  {
    id: "vendor",
    label: "Vendor SaaS",
    Icon: Cloud,
    agent: "The vendor runs it in its own account",
    witness: "Routed gateway, only if the vendor agrees",
    strength: "The vendor keeps hosting",
    status: "A caveat, not a guarantee",
  },
  {
    id: "attested",
    label: "Attested runtime",
    Icon: ShieldCheck,
    agent: "Hardware-backed runtime",
    witness: "Attested observation path",
    strength: "Stronger evidence about the code running",
    status: "Future option",
  },
];

export function DeploymentGuide() {
  return (
    <div className="deployment-chart">
      <div className="deployment-grid" role="table" aria-label="Where the agent and witness would run">
        <div className="deployment-grid-row deployment-grid-head" role="row">
          <span role="columnheader">Option</span>
          <span role="columnheader">Agent</span>
          <span role="columnheader">Witness</span>
          <span role="columnheader">Status</span>
        </div>
        {options.map((option) => (
          <div className="deployment-grid-row" role="row" key={option.id}>
            <strong role="cell"><option.Icon aria-hidden="true" />{option.label}</strong>
            <span role="cell" data-label="Agent">{option.agent}</span>
            <span role="cell" data-label="Witness">{option.witness}</span>
            <span role="cell" data-label="Status" className="deployment-grid-status">{option.status}</span>
          </div>
        ))}
      </div>
      <p className="deployment-note">
        All four are separate proposals, not steps. This demo runs only in the browser.
      </p>
    </div>
  );
}
