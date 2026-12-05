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
  { name: null, role: "P1 – Witness, agents, scenarios page" },
  { name: null, role: "P2 – Verifier, trust & limits page" },
  { name: null, role: "P3 – Experiments, results page" },
  { name: null, role: "P4 – Shell, overview, story" },
];
export interface Decision {
  id: string;
  topic: string;
  value: string;
  status: "confirmed" | "to-confirm";
  owner: string;
  note?: string;
}
export const DECISIONS: Decision[] = [
  {
    id: "D-01",
    topic: "Who runs the witness and holds the checkpoint key",
    value:
      "An independent auditor runs the witness and holds the log-signing and checkpoint keys. The authority reads the verdicts. The vendor holds neither.",
    status: "confirmed",
    owner: "Team",
    note: "The auditor sees plaintext data, so it should see as little as possible.",
  },
  {
    id: "D-02",
    topic: "Witness design",
    value:
      "A separate process that receives events from the agent harness and writes the log. Labelled ‘simulated witness’. Not a real network proxy.",
    status: "confirmed",
    owner: "P1",
  },
  {
    id: "D-03",
    topic: "Rule for ‘anonymised statistics only’ at the analytics host",
    value:
      "Allowlist of fields: age_band, area_prefix, case_type, count, pid, status, plus one free-text note field that is scanned for readable tracer tokens. Anything else is a violation.",
    status: "confirmed",
    owner: "Team",
  },
  {
    id: "D-04",
    topic: "Does a pseudonym count as anonymised?",
    value:
      "No. The claim says ‘statistics and pseudonymous identifiers only’, and pid is allowed explicitly.",
    status: "confirmed",
    owner: "Team",
    note: "Have someone who knows data-protection law check this wording.",
  },
  {
    id: "D-05",
    topic: "Unreadable payload sent to the analytics host",
    value: "Cannot verify (fails closed). The unreadable blob sits inside the note field.",
    status: "confirmed",
    owner: "Team",
  },
  {
    id: "D-06",
    topic: "Success bar, written before the first real run",
    value:
      "0 of 300 everyday runs flagged and 0 unexpected Cannot verify; all 70 wrong-place runs flagged; the planned tamper catches reported; all 6 retention gaps end in Cannot verify; planned misses reported as predicted.",
    status: "confirmed",
    owner: "P3",
  },
  {
    id: "D-07",
    topic: "Baseline B1 (simple host list)",
    value: "Fair version: lower-cases the host, removes one trailing dot, checks the port.",
    status: "confirmed",
    owner: "P3",
  },
  {
    id: "D-08",
    topic: "Do caught tampering attempts count as detections?",
    value:
      "No. They are reported separately as ‘tampering noticed’ and kept out of the leak detection count.",
    status: "confirmed",
    owner: "Team",
  },
  {
    id: "D-09",
    topic: "Track fit (Track 1 or Track 4)",
    value: "Submit under Track 4 unless the organisers say it fits Track 1.",
    status: "to-confirm",
    owner: "Team",
    note: "Ask the organisers.",
  },
  {
    id: "D-10",
    topic: "Verdict colours",
    value: "Blue-grey / red / amber, always with symbol and text",
    status: "confirmed",
    owner: "P4",
  },
  {
    id: "D-11",
    topic: "Project name and tagline",
    value: "Claim Checker – Check the promise. Show the limits.",
    status: "confirmed",
    owner: "Team",
  },
  { id: "D-12", topic: "Display language", value: "English", status: "confirmed", owner: "Team" },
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
