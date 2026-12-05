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
      <p className="deployment-lead">Four ways to run the same check. Each is a separate option, not a sequence.</p>
      <ol className="deployment-stages">
        {options.map((option, index) => (
          <li className="deployment-stage" key={option.id}>
            <span className="deployment-stage-num mono" aria-hidden="true">
              {String(index + 1).padStart(2, "0")}
            </span>
            <h3>
              <option.Icon aria-hidden="true" />
              <span>{option.label}</span>
            </h3>
            <p className="deployment-where">
              <strong>Agent</strong>
              {option.agent}
            </p>
            <p className="deployment-where">
              <strong>Witness</strong>
              {option.witness}
            </p>
            <p className="deployment-plus">{option.strength}</p>
            <p className="deployment-status">{option.status}</p>
          </li>
        ))}
      </ol>
      <p className="deployment-note">
        All four are proposals for a future build. This demo runs the agent and the witness in the
        browser only — no gateway, firewall or evidence store is connected.
      </p>
    </div>
  );
}
