import { daysUntil } from "./ctx";

export type Doc = { id: number; worker_id: number; type: string; number: string; expires_on: string };
export type DocState = "regular" | "expiring" | "expired";

export const docState = (expires: string): DocState => {
  const d = daysUntil(expires);
  return d < 0 ? "expired" : d <= 30 ? "expiring" : "regular";
};

/** Situação documental do colaborador = pior situação entre seus documentos */
export function workerDocs(docs: Doc[]) {
  const states = docs.map((d) => docState(d.expires_on));
  const state: DocState = states.includes("expired") ? "expired" : states.includes("expiring") ? "expiring" : "regular";
  const sorted = [...docs].sort((a, b) => a.expires_on.localeCompare(b.expires_on));
  const critical = sorted.find((d) => docState(d.expires_on) !== "regular") ?? sorted.find((d) => daysUntil(d.expires_on) >= 0) ?? sorted[0];
  const blocked = docs.some((d) => (d.type === "work_permit" || d.type === "medical") && daysUntil(d.expires_on) < 0);
  return { state, critical, blocked };
}
