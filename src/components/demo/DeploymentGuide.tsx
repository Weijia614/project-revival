import { FlaskConical, Building2, Cloud, ShieldCheck } from "lucide-react";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";

const deployments = [
  {
    id: "sandbox", label: "Sandbox", Icon: FlaskConical,
    title: "Auditor-controlled acceptance test",
    agent: "The buyer or auditor runs a test copy of the vendor’s software in an isolated environment.",
    witness: "An auditor-owned tool-call gateway, backed by a firewall that blocks unapproved outbound traffic.",
    strength: "Control over the test environment; fictional records can enter through normal intake without real-world actions.",
    limit: "A test build is not production. A vendor could behave differently under observation or change the software later.",
    status: "Proposed first deployment. Today’s demo simulates the agent and witness locally; it does not deploy a sandbox or firewall.",
  },
  {
    id: "buyer", label: "Buyer-hosted", Icon: Building2,
    title: "Production in the buyer’s own cloud account",
    agent: "The vendor supplies the software; the buyer runs it in its own account.",
    witness: "The buyer’s outbound gateway, with an independent auditor co-signing small checkpoints.",
    strength: "The buyer controls the network. The auditor can check the record’s length and last hash without routinely receiving raw messages.",
    limit: "Needs vendor agreement and buyer approval. Vendor administrator access could weaken coverage, and the witness handles real data.",
    status: "Preferred production proposal, not a tested deployment.",
  },
  {
    id: "vendor", label: "Vendor SaaS", Icon: Cloud,
    title: "Software hosted by the vendor",
    agent: "The vendor runs the agent in its own cloud account.",
    witness: "Only with cooperation: outbound calls routed through a buyer or auditor gateway, with evidence copied to an auditor-controlled store.",
    strength: "The vendor keeps hosting the software, if it agrees to route and record traffic independently.",
    limit: "The vendor controls the account. Software alone cannot prove every outbound path passes the witness; an unseen path remains a blind spot.",
    status: "A caveat, not an independence guarantee.",
  },
  {
    id: "attested", label: "Attested runtime", Icon: ShieldCheck,
    title: "Hardware-backed execution",
    agent: "The agent runs in a hardware-backed environment whose identity and configuration can be checked.",
    witness: "A proposed attested observation path, subject to the hardware and network trust model.",
    strength: "Could provide stronger evidence about the software and configuration actually running.",
    limit: "Requires specialist infrastructure and verification. It does not automatically prove traffic coverage or eliminate privacy risks.",
    status: "Future option only; not implemented or tested here.",
  },
];

export function DeploymentGuide() {
  return (
    <Tabs defaultValue="sandbox">
      <TabsList aria-label="Deployment options" className="grid h-auto w-full grid-cols-2 gap-1 md:grid-cols-4">
        {deployments.map(({ id, label, Icon }) => (
          <TabsTrigger key={id} value={id} className="min-w-0 gap-2 whitespace-normal py-3">
            <Icon className="size-4 shrink-0" aria-hidden="true" />{label}
          </TabsTrigger>
        ))}
      </TabsList>
      {deployments.map((option) => (
        <TabsContent key={option.id} value={option.id} className="pt-5">
          <h3>{option.title}</h3>
          <p className="text-muted-foreground">{option.status}</p>
          <dl className="grid gap-x-8 gap-y-5 py-4 md:grid-cols-2">
            {[["Vendor’s agent", option.agent], ["Independent witness", option.witness], ["Why consider it", option.strength], ["What remains uncertain", option.limit]].map(([label, text]) => (
              <div key={label} className="min-w-0 border-t border-border pt-4">
                <dt className="font-semibold">{label}</dt>
                <dd className="m-0 mt-2 text-muted-foreground">{text}</dd>
              </div>
            ))}
          </dl>
        </TabsContent>
      ))}
    </Tabs>
  );
}

