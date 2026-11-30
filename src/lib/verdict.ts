export type Verdict = "accepted" | "pool" | "discarded";

export function computeVerdict(params: {
  missingMustHave: string[];
  score: number;
  minScore: number;
}): Verdict {
  if (params.missingMustHave.length > 0) return "discarded";
  if (params.score >= params.minScore) return "accepted";
  return "pool";
}

export const VERDICT_LABEL: Record<Verdict, string> = {
  accepted: "Preseleccionado",
  pool: "En talent pool",
  discarded: "Descartado",
};
