import type { Verdict } from "@/config/app.config";
export interface Event {
  seq: number;
  ts: string;
  dest: string;
  template: string;
  payload_preview: string;
  flagged: boolean;
}
export interface Run {
  run_id: string;
  family: string;
  subfamily: string;
  title: string;
  verdict: Verdict;
  reason: string;
  outcome_class: string;
  ground_truth_violation: boolean;
  baselines: Record<string, string>;
  note: string;
  canaries_touched: number | null;
  evidence_event_seqs: number[];
  log_signer: string;
  checkpoint_present: boolean | null;
  events: Event[];
}
export interface Results {
  schema_version: string;
  MOCK: boolean;
  data_marker: "SYNTHETIC";
  claim: { plain_language: string; scope_note: string; claim_id: string; claim_version: string };
  run_metadata: { seed: number | string; commit_hash: string };
  runs: Run[];
}
