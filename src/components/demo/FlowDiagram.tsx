import { useState } from "react";
import { ArrowLeft, ArrowRight, FileCheck2, Send, Eye, BookOpen, ScanSearch, LockKeyhole, ShieldAlert } from "lucide-react";
import { Button } from "@/components/ui/button";

const steps = [
  { title: "Signed promise", icon: FileCheck2, caption: "The rule comes first", text: "The signed promise names the approved destinations, the content the restricted host may receive, and says the witnessed record must not be altered.", detail: "Citizen records → approved places. Anonymised statistics → analytics only. The sealed record → unchanged." },
  { title: "Agent sends data", icon: Send, caption: "A message leaves the agent", text: "The vendor’s agent sends data. Made-up residents carry unique codes, so if one turns up where it should not, there is something to investigate.", detail: "A tracer record travels inside a fictional outgoing message." },
  { title: "Outside observer", icon: Eye, caption: "The journey becomes evidence", text: "A camera on the loading dock, run by the inspector, not the company. It writes a numbered, sealed record — a simulated witness, not a real network proxy.", detail: "Order, time, destination and message are recorded by the independent auditor." },
  { title: "Sealed record", icon: BookOpen, caption: "Keep the evidence intact", text: "A numbered ledger: tearing out a page leaves a visible gap. Each entry is linked to the one before it and signed.", detail: "An outside copy of the log’s length and last entry can expose a cut-off ending." },
  { title: "Checker answers", icon: ScanSearch, caption: "Promise meets observed evidence", text: "The checker compares that record with the signed promise and the outside copy of its length and last entry.", detail: "◎ No violation observed · ✕ Violation · ? Cannot verify" },
];

export function FlowDiagram() {
  const [step, setStep] = useState(0);
  const current = steps[step] ?? steps[0];
  if (!current) return null;
  const Icon = current.icon;
  return (
    <div className="process-timeline">
      <nav aria-label="Evidence timeline">
        <ol className="process-stations">
          {steps.map((item, index) => {
            const StationIcon = item.icon;
            return <li key={item.title} className={index <= step ? "process-complete" : ""}>
              <Button variant="ghost" className="process-station" aria-current={index === step ? "step" : undefined} onClick={() => setStep(index)}>
                <span className="process-station-icon"><StationIcon aria-hidden="true" /></span>
                <span className="process-station-number">0{index + 1}</span>
                <span>{item.title}</span>
              </Button>
              {index < steps.length - 1 && <ArrowRight className="process-connector" aria-hidden="true" />}
            </li>;
          })}
        </ol>
      </nav>
      <div className="process-scene" aria-live="polite">
        <div className="process-copy">
          <span className="process-kicker">0{step + 1} / {current.caption}</span>
          <h3>{current.title}</h3>
          <p>{current.text}</p>
          <p className="process-detail">{current.detail}</p>
        </div>
        <div className="process-visual" aria-hidden="true" data-scan={step === steps.length - 1 ? "true" : undefined}>
          <span className="process-evidence-icon"><Icon /></span>
          <div className="process-record-lines"><span /><span /><span /></div>
          <div className="process-evidence-label">{step === 0 ? "Signed rule" : step === 1 ? "Outgoing message" : step === 2 ? "Witnessed event" : step === 3 ? "1 → 2 → 3 → …" : "Evidence → answer"}</div>
          <span className="process-seal"><LockKeyhole />{step >= 3 ? "Auditor signature" : "Fictional data"}</span>
        </div>
      </div>
      <div className="process-side-paths">
        <div><LockKeyhole aria-hidden="true" /><span><strong>Outside copy → checker</strong><br />Length and last entry, kept separately from the record.</span></div>
        <div className="process-blind-path"><ShieldAlert aria-hidden="true" /><span><strong>Unobserved path → blind spot</strong><br />A path around the observer is not in the record. The checker cannot see what happened there.</span></div>
      </div>
      <div className="process-controls">
        <Button variant="outline" disabled={step === 0} onClick={() => setStep(s => Math.max(0, s - 1))}><ArrowLeft />Previous</Button>
        <span role="status">Step {step + 1} of {steps.length}</span>
        <Button disabled={step === steps.length - 1} onClick={() => setStep(s => Math.min(steps.length - 1, s + 1))}>Next<ArrowRight /></Button>
      </div>
    </div>
  );
}
