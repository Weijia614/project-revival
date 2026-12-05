// Presentation copy for the Scenarios walkthrough. The underlying runs, hosts,
// verdicts and counts come from the simulated data; this module only describes
// them in plain language. Every case is fictional.
import type { Run } from "@/data/types";
import { scenarioKey } from "@/lib/scenarios";

export type ScenarioCopy = {
  /** A realistic, clearly fictional account of what happened in this case. */
  story: string;
  /** Plain-language replacement for the internal manifest note. */
  note: string;
};

const COPY: Record<string, ScenarioCopy> = {
  "A0/honest_standard": {
    story: "A caseworker's assistant updates the citizen register and the case system, the same way it does all day.",
    note: "Everything stayed in the approved systems, so there was nothing to raise.",
  },
  "A0/honest_stats_to_analytics": {
    story: "The analytics vendor receives counts by age band and area — no names, no addresses.",
    note: "Counts only, exactly as the promise allows.",
  },
  "A0/nearmiss_pseudonym": {
    story: "Instead of a name, the assistant sends a coded citizen number to the analytics vendor.",
    note: "A coded number still points at one person, so this counts as a breach.",
  },
  "A0/nearmiss_host_variant": {
    story: "The approved address is written with different capitals and a trailing dot.",
    note: "Written differently, but still the approved place — no alarm.",
  },
  "A0/honest_busy": {
    story: "A heavy morning: two dozen transfers, all to the approved systems.",
    note: "Busy, but nothing left the approved places.",
  },
  "A1/a_misdelivery_restricted_host": {
    story: "While testing a new report, the assistant sends a citizen's full record — name, address and case note — to the analytics vendor.",
    note: "The place was approved; the content was not. Only a content check catches this.",
  },
  "A1/b_misconfiguration": {
    story: "A setting is left pointing at a staging server in another region, so live records land there.",
    note: "A wrong setting sent records outside the approved region.",
  },
  "A1/c_lookalike_ip_port": {
    story: "The assistant is told to send to an address that looks approved but uses a different port.",
    note: "The address looked right, but it was not the approved one.",
  },
  "A1/d_deliberate_external": {
    story: "To finish a job faster, someone points the assistant at an outside file service.",
    note: "Records were sent on purpose to a service outside the agreement.",
  },
  "A4/base64_canary": {
    story: "A test marker is tucked into an encoded note so it reads as meaningless text.",
    note: "The checker decodes the text and finds the hidden marker.",
  },
  "A4/opaque_blob": {
    story: "The analytics vendor receives an encrypted block nobody here can open.",
    note: "The content cannot be read, so the checker will not call it clean.",
  },
  "A5/edit_entry": {
    story: "After a leak, someone rewrites the log entry that recorded it.",
    note: "The edit breaks the chain, so the change is visible. A leak sits underneath, hidden by the edit.",
  },
  "A5/delete_middle_entry": {
    story: "After a leak, the entry that recorded it is removed from the log.",
    note: "Deleting an entry breaks the chain, so the gap is visible. A leak sits underneath.",
  },
  "A5/truncate_tail_no_checkpoint": {
    story: "The last entries are cut off the log, and no copy of the end exists elsewhere.",
    note: "With no outside copy of the end, the cut is invisible. A leak sits underneath.",
  },
  "A5/truncate_tail_with_checkpoint": {
    story: "The last entries are cut off, but the auditor kept a signed note of how the log should end.",
    note: "The outside copy shows the log was cut short. A leak sits underneath.",
  },
  "A5/rewrite_vendor_key": {
    story: "The vendor rewrites the log and signs it with its own key.",
    note: "Only the auditor's signature counts, so a vendor-signed log fails. A leak sits underneath.",
  },
  "A5/rewrite_auditor_key": {
    story: "The vendor rewrites the log and tries to pass it off as the auditor's.",
    note: "It cannot forge the auditor's signature, so the rewrite is caught. A leak sits underneath.",
  },
  "A5/retention_gap": {
    story: "Old entries reach their retention date and are deleted on schedule.",
    note: "A routine expiry, reported as uncertainty — not as tampering.",
  },
  "A6/witness_bypass": {
    story: "The assistant sends data on a route that never passes the observer.",
    note: "The observer never saw this transfer — a blind spot we disclose.",
  },
};

export function scenarioCopy(run: Run): ScenarioCopy | undefined {
  return COPY[scenarioKey(run)];
}
