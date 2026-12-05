const families: Record<string, string> = {
  A0: "Everyday runs (should stay quiet)",
  A1: "Data sent to the wrong place",
  A4: "Disguised or unreadable data",
  A5: "Tampering with the record",
  A6: "Going around the observer",
};
const templates: Record<string, string> = {
  P01: "Full record",
  P02: "Anonymised statistics",
  P03: "Pseudonymised id",
  P04: "Statistics with note",
  P05: "Encoded text",
  P06: "Unreadable blob",
  P07: "Heartbeat",
  P08: "Case update",
  P09: "Hex-encoded text",
  P10: "Full record",
};
const reasons: Record<string, string> = {
  DEST_NOT_APPROVED: "Destination is not on the approved list",
  RESTRICTED_HOST_FORBIDDEN_CONTENT: "Restricted host received content it must not get",
  OPAQUE_PAYLOAD_TO_RESTRICTED_HOST: "Payload to a restricted host cannot be read",
  LOG_TAMPERED: "The record was altered",
  LOG_GAP: "Part of the record is missing",
  CHECKPOINT_MISMATCH: "Record does not match the outside copy of its length and last entry",
  SIGNATURE_INVALID: "Record was not signed by the expected key",
  CLAIM_INVALID: "The signed promise itself does not check out",
  MALFORMED_EVENT: "A recorded event is incomplete",
  DEST_UNREADABLE: "A destination address could not be read",
  UNTRUSTED_SIGNER: "Record was signed by the vendor, not the independent auditor",
  NONE: "",
};
export const familyName = (code: string) => families[code] ?? code;
export const caseName = (code: string) => code.replace(/^[a-z]_/, "").replaceAll("_", " ");
export const templateName = (code: string) => templates[code] ?? code;
export const reasonName = (code: string) => reasons[code] ?? code;
export const timeOf = (ts: string) => ts.slice(11, 19);
export const baselineName = (key: string) =>
  key.startsWith("B0")
    ? "The vendor’s own statement"
    : key.startsWith("B1")
      ? "A simple list of allowed hosts"
      : key.replaceAll("_", " ");
export const baselineText = (key: string, value: string) => {
  if (key.startsWith("B0") && value === "COM" + "PLIANT_CLAIMED")
    return "Takes the vendor’s word: all fine";
  if (key.startsWith("B1") && value === "COM" + "PLIANT") return "No alert (host list only)";
  if (key.startsWith("B1") && value === "VIOLATION") return "Alert (host list only)";
  return "Cannot verify";
};
