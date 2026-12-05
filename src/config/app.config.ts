export const APP = { name: "Claim Checker", tagline: "Check the promise. Show the limits." };
export const VERDICTS = {
  NO_VIOLATION_OBSERVED: {
    label: "No violation observed (within witnessed scope)",
    symbol: "◎",
    short: "Nothing seen",
    explain:
      "We looked where we could see and found nothing wrong. This is not a certificate: anything outside the observer’s view is untested.",
  },
  VIOLATION: {
    label: "Violation",
    symbol: "✕",
    short: "Violation",
    explain:
      "Recorded evidence shows data went somewhere, or in a form, that the signed claim does not allow.",
  },
  CANNOT_VERIFY: {
    label: "Cannot verify",
    symbol: "?",
    short: "Cannot verify",
    explain:
      "The evidence is missing, damaged or unreadable, so no honest answer is possible. This is never counted as a pass.",
  },
} as const;
export type Verdict = keyof typeof VERDICTS;
export const BANNER = {
  synthetic:
    "SYNTHETIC DATA – every resident, host and log in this demo is fictional. This is a prototype, not a product.",
  mock: "MOCK DATA – the verdicts shown are planned expectations, not measured results.",
};
export const TEAM = [
  { name: null, role: "Technical – witness, verifier and the checker" },
  { name: null, role: "Technical – simulation, scenarios and results" },
  { name: null, role: "Managerial & legal – the promise, assumptions and limits" },
  { name: null, role: "Design & UI – shell, overview and story" },
];
export interface Assumption {
  id: string;
  text: string;
  note?: string;
}
export const ASSUMPTIONS: Assumption[] = [
  {
    id: "A-01",
    text:
      "An independent auditor runs the witness and holds the log-signing and checkpoint keys. The authority reads the verdicts. The vendor holds neither.",
    note: "The auditor sees plaintext data, so it should see as little as possible.",
  },
  {
    id: "A-02",
    text:
      "The witness is a separate process that receives events from the agent harness and writes the log — a simulated witness, not a real network proxy.",
  },
  {
    id: "A-03",
    text:
      "“Anonymised statistics only” at the analytics host means an allowlist of fields: age_band, area_prefix, case_type, count, pid, status, plus one free-text note field scanned for readable tracer tokens. Anything else is a violation.",
  },
  {
    id: "A-04",
    text:
      "A pseudonym is not anonymised. The promise allows “statistics and pseudonymous identifiers only”, and pid is allowed explicitly.",
    note: "Have someone who knows data-protection law check this wording.",
  },
  {
    id: "A-05",
    text:
      "An unreadable payload sent to the analytics host cannot be verified, so it fails closed. The unreadable blob sits inside the note field.",
  },
  {
    id: "A-06",
    text:
      "The success bar was written before the first run: 0 of 300 everyday runs flagged and 0 unexpected Cannot verify; all 70 wrong-place runs flagged; the planned tamper catches reported; all 6 retention gaps end in Cannot verify; planned misses reported as predicted.",
  },
  {
    id: "A-07",
    text:
      "The simple host-list baseline (B1) is a fair version: lower-cases the host, removes one trailing dot, checks the port.",
  },
  {
    id: "A-08",
    text:
      "Caught tampering attempts are reported separately as “tampering noticed” and kept out of the leak detection count.",
  },
];
export const NAV = [
  { path: "/", label: "Overview", owner: "P4" },
  { path: "/how-it-works", label: "How it works", owner: "P4" },
  { path: "/scenarios", label: "Scenarios", owner: "P1" },
  { path: "/results", label: "Results", owner: "P3" },
  { path: "/trust-limits", label: "Trust & limits", owner: "P2" },
  { path: "/about", label: "About", owner: "P4" },
] as const;
export function pageHead(title: string, description: string) {
  const full = title === APP.name ? `${APP.name} — ${APP.tagline}` : `${title} — ${APP.name}`;
  return {
    meta: [
      { title: full },
      { name: "description", content: description },
      { property: "og:title", content: full },
      { property: "og:description", content: description },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  };
}
