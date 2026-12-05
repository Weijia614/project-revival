// Only this module reads the team-owned data file. Text parsing keeps an empty or
// malformed replacement visible as a data error instead of breaking the page.
import raw from "./results.json?raw";
import { validateResults } from "./validate";
let input: unknown;
try {
  input = JSON.parse(raw);
} catch {
  input = null;
}
const validated = validateResults(input);
export const RESULTS = validated.results;
export const DATA_PROBLEMS = validated.problems;
export const IS_MOCK = validated.isMock;
