import audited from "../../../../knowledge/component-libraries/discovery/source-audits.json" with { type: "json" };
import candidates from "../../../../knowledge/component-libraries/discovery/candidates.json" with { type: "json" };
import type { SourceAudit } from "./catalog.ts";

const sourceAudits = audited as SourceAudit[];
export const ecosystemCandidates = candidates;

export function getSourceAudit(id: string, commit: string) {
  return sourceAudits.find((item) => item.id === id && item.commit === commit);
}
