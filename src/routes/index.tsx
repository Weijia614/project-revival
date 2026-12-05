// OWNER: P4
import { useState } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowRight, Eye, FileWarning, Play, ScanSearch, ShieldAlert } from "lucide-react";
import { APP, pageHead } from "@/config/app.config";
import { RESULTS } from "@/data/results";
import { Callout, Section, NextLink } from "@/components/demo/ui";
import { ClaimCard, VerdictLegend } from "@/components/verdict/verdict";
import { PitchDemo } from "@/components/pitch/PitchDemo";
import { PITCH_DURATION, pitchSceneIndex, type PitchSceneId } from "@/lib/pitch";

export const Route = createFileRoute("/")({
  head: () =>
    pageHead(
      APP.name,
      "A 90-second interactive pitch about checking a vendor’s promise against fictional recorded evidence, with the limits in plain sight.",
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
          <p className="pitch-hero-eyebrow">
            <span className="small-ring" />
            {APP.name.toUpperCase()} · {PITCH_DURATION}-SECOND INTERACTIVE PITCH
          </p>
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
                <small>90 seconds · pause or explore anytime</small>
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
          <div className="pitch-hero-facts" aria-label="Pitch facts">
            <div>
              <strong>{RESULTS?.runs.length ?? 0}</strong>
              <span>fictional scenarios</span>
            </div>
            <div>
              <strong>3</strong>
              <span>possible answers</span>
            </div>
            <div>
              <strong>90</strong>
              <span>seconds, presenter paced</span>
            </div>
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
        A company says it only sends your data to approved places. Today we mostly have to take its
        word for it.
      </Callout>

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
      <Section eyebrow="NEXT" title="Keep exploring">
        <div className="three-grid">
          <NextLink
            to="/how-it-works"
            title="How it works"
            description="Follow a record from the promise to the checker."
            number="01 · THE APPROACH"
          />
          <NextLink
            to="/scenarios"
            title="Scenarios"
            description="Pick a run. Look at the evidence. See the answer."
            number="02 · THE EVIDENCE"
          />
          <NextLink
            to="/trust-limits"
            title="Trust & limits"
            description="See who we rely on, and what the checker misses."
            number="03 · THE BOUNDARIES"
          />
        </div>
      </Section>

      <PitchDemo open={pitchOpen} startScene={startScene} onClose={() => setPitchOpen(false)} />
    </>
  );
}
