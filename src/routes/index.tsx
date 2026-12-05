// OWNER: P4
import { useState } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowRight, Eye, FileWarning, Play, ScanSearch, ShieldAlert, Leaf, Building2 } from "lucide-react";
import { APP, pageHead } from "@/config/app.config";
import { Callout, Section } from "@/components/demo/ui";
import { ClaimCard, VerdictLegend } from "@/components/verdict/verdict";
import { PitchDemo } from "@/components/pitch/PitchDemo";
import { pitchSceneIndex, type PitchSceneId } from "@/lib/pitch";
import { Logo } from "@/components/shell/Logo";

export const Route = createFileRoute("/")({
  head: () =>
    pageHead(
      APP.name,
      "Check a vendor’s promise against fictional recorded evidence, with the limits in plain sight.",
    ),
  component: Overview,
});

const moments: {
  id: PitchSceneId;
  number: string;
  title: string;
  text: string;
  icon: typeof Eye;
}[] = [
  {
    id: "everyday",
    number: "01",
    title: "An everyday run",
    text: "Approved hosts and expected content stay quiet.",
    icon: Eye,
  },
  {
    id: "catch",
    number: "02",
    title: "A content catch",
    text: "The host is approved. The full record is not.",
    icon: ScanSearch,
  },
  {
    id: "tamper",
    number: "03",
    title: "An altered record",
    text: "An outside checkpoint exposes the cut-off end.",
    icon: FileWarning,
  },
  {
    id: "limits",
    number: "04",
    title: "A known blind spot",
    text: "A path around the observer leaves no evidence.",
    icon: ShieldAlert,
  },
];

function Overview() {
  const [pitchOpen, setPitchOpen] = useState(false);
  const [startScene, setStartScene] = useState(0);

  function openPitch(id: PitchSceneId = "promise") {
    setStartScene(Math.max(0, pitchSceneIndex(id)));
    setPitchOpen(true);
  }

  return (
    <>
      <section className="pitch-hero" aria-labelledby="pitch-hero-title">
        <span className="hero-word" aria-hidden="true">CHECK</span>
        <svg className="hero-rings" viewBox="0 0 1000 600" preserveAspectRatio="xMidYMid slice" fill="none" stroke="currentColor" aria-hidden="true">
          <circle cx="760" cy="300" r="140" strokeWidth="1.5" />
          <circle cx="760" cy="300" r="240" strokeWidth="1.2" />
          <circle cx="760" cy="300" r="350" strokeWidth="1" />
          <circle cx="160" cy="520" r="220" strokeWidth="1" />
        </svg>
        <div className="pitch-hero-copy">
          <Logo variant="full" className="pitch-hero-logo" />
          <h1 id="pitch-hero-title">
            Check the promise.
            <br />
            <em>Show the limits.</em>
          </h1>
          <p className="pitch-hero-lead">
            Follow the evidence from a vendor’s promise to three honest answers — including the
            answer nobody wants: <strong>Cannot verify.</strong>
          </p>
          <div className="pitch-hero-actions">
            <button className="pitch-start-button" onClick={() => openPitch()}>
              <span className="pitch-start-icon">
                <Play aria-hidden="true" />
              </span>
              <span>
                <strong>Start the pitch</strong>
              </span>
              <ArrowRight aria-hidden="true" />
            </button>
            <Link to="/scenarios" className="pitch-text-link">
              See the scenarios <ArrowRight aria-hidden="true" />
            </Link>
            <Link to="/how-it-works" className="hero-secondary">
              How it works
            </Link>
          </div>
        </div>

        <button
          className="pitch-storyboard"
          onClick={() => openPitch("method")}
          aria-label="Open the pitch at the approach chapter"
        >
          <div className="pitch-storyboard-top">
            <span>INTERACTIVE STORYBOARD</span>
            <span className="pitch-storyboard-status">
              <i /> READY TO PLAY
            </span>
          </div>
          <div className="pitch-network" aria-hidden="true">
            <div className="pitch-network-grid" />
            <div className="pitch-network-node pitch-node-vendor">
              <span>01</span>
              <strong>Promise</strong>
              <small>Signed claim</small>
            </div>
            <div className="pitch-network-node pitch-node-witness">
              <span>02</span>
              <strong>Witness</strong>
              <small>Observed events</small>
              <i className="pitch-observer-ring" />
            </div>
            <div className="pitch-network-node pitch-node-verdict">
              <span>03</span>
              <strong>Verdict</strong>
              <small>Evidence compared</small>
            </div>
            <span className="pitch-network-line pitch-line-one">
              <i />
            </span>
            <span className="pitch-network-line pitch-line-two">
              <i />
            </span>
            <div className="pitch-network-caption">PROMISE → EVIDENCE → ANSWER</div>
          </div>
          <div className="pitch-storyboard-bottom">
            <span>8 guided chapters</span>
            <span>
              <Play /> Play from the approach
            </span>
          </div>
        </button>
      </section>

      <Callout title="The problem in one sentence">
        A company says it only sends your data to approved places and that the record of those
        transfers stays unaltered. Today we mostly have to take its word for both.
      </Callout>

      <Section eyebrow="PRACTICAL APPLICATIONS" title="Where the promise matters">
        <div className="application-grid">
          <div className="application-item">
            <Leaf aria-hidden="true" />
            <h3>Sustainable data centres</h3>
            <p>An organisation could restrict data transfers to a list of data centres independently assessed for energy sourcing and efficiency. The checker could flag observed traffic sent outside that approved list.</p>
            <p className="application-limit">A destination address alone cannot prove sustainability or that data stays there. Energy evidence, facility checks and ongoing storage monitoring would still be needed; this demo does not provide them.</p>
          </div>
          <div className="application-item">
            <Building2 aria-hidden="true" />
            <h3>Vendor leaks and altered records</h3>
            <p>Compare a vendor’s data-handling promise with independently observed transfers. Look for records sent to unapproved places, forbidden content sent to a restricted service, and changes to the signed evidence.</p>
            <p className="application-limit">The demo checks leaks and modification of witnessed records, not every change to data held by a vendor. Traffic outside the observer and unreadable messages remain limits.</p>
          </div>
        </div>
      </Section>

      <Section
        title="One promise. Four revealing moments."
        lead="Choose a moment to jump straight into the pitch."
      >
        <div className="pitch-moment-grid">
          {moments.map(({ id, number, title, text, icon: Icon }) => (
            <button className="pitch-moment" key={id} onClick={() => openPitch(id)}>
              <span className="pitch-moment-number">{number}</span>
              <Icon aria-hidden="true" />
              <strong>{title}</strong>
              <span>{text}</span>
              <span className="pitch-moment-play">
                <Play /> Play chapter <ArrowRight />
              </span>
            </button>
          ))}
        </div>
      </Section>

      <Section eyebrow="THE PROMISE" title="The promise we check">
        <ClaimCard />
      </Section>
      <Section
        title="Three possible answers"
        lead="What the evidence says — and what it cannot tell us."
      >
        <VerdictLegend />
      </Section>
      <PitchDemo open={pitchOpen} startScene={startScene} onClose={() => setPitchOpen(false)} />
    </>
  );
}
