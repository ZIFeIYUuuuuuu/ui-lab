import { pathToFileURL } from "node:url";
import { loadKnowledgeSearch, type Hit, type Query } from "../../packages/knowledge-search/src/index.ts";
import original from "../fixtures/knowledge-search/evaluation.json" with { type: "json" };
import holdout from "../fixtures/knowledge-search/semantic-holdout.json" with { type: "json" };

interface Case {
  id: string;
  group: string;
  query: Query;
  expected: string[];
  alternatives?: string[][];
  forbidden?: string[];
  minRank?: number;
  mustBeEmpty?: boolean;
  bookPage?: boolean;
}

const cases = [...original.cases, ...holdout.cases] as Case[];
const modes = ["keyword", "mixed-without-semantic", "mixed"] as const;
type Mode = typeof modes[number];
const k = 5;
const mean = (values: number[]) => values.length ? values.reduce((a, b) => a + b, 0) / values.length : null;

export function check(c: Case, hits: Hit[]) {
  const ids = hits.map(({ record }) => record.id);
  const groups = [...c.expected.map((id) => [id]), ...(c.alternatives ?? [])];
  const ranks = groups.map((group) => {
    const i = ids.findIndex((id) => group.includes(id));
    return i === -1 ? Infinity : i + 1;
  });
  const relevant = new Set(groups.flat());
  const violations = [
    ...(c.mustBeEmpty && hits.length ? ["结果应为空"] : []),
    ...(c.forbidden ?? []).filter((id) => ids.includes(id)).map((id) => `不允许返回 ${id}`),
    ...(c.bookPage && hits.some(({ record }) => relevant.has(record.id) && !record.provenance.some((evidence) =>
      evidence.type === "knowledge" && evidence.reference.sourceType === "BOOK"
      && evidence.reference.printedPage > 0 && evidence.reference.pdfPage > 0 && !!evidence.reference.evidenceReference))
      ? ["匹配图书知识缺失有效页码"] : []),
  ];
  return {
    id: c.id, group: c.group, ids, violations,
    recall: groups.length ? ranks.filter((rank) => rank <= k).length / groups.length : null,
    reciprocalRank: groups.length ? 1 / Math.min(...ranks) : null,
    missedThreshold: ranks.some((rank) => rank > (c.minRank ?? Infinity)),
  };
}

export async function evaluate(semantic: boolean) {
  const engine = await loadKnowledgeSearch();
  const modeResults = {} as Record<Mode, Awaited<ReturnType<typeof check>>[]>;
  const semanticStates = new Set<string>();
  for (const mode of modes) {
    const rows = [];
    for (const c of cases) {
      const query = { ...c.query, limit: k };
      if (mode === "keyword") rows.push(check(c, engine.search(query)));
      else {
        const result = await engine.searchHybrid(query, { semantic: semantic && mode === "mixed" });
        if (mode === "mixed") semanticStates.add(result.semantic.status);
        rows.push(check(c, result.hits));
      }
    }
    modeResults[mode] = rows;
  }
  const metrics = Object.fromEntries(modes.map((mode) => {
    const rows = modeResults[mode];
    const held = rows.filter(({ group }) => group === "holdout");
    const measures = (items: typeof rows) => ({
      recallAt5: mean(items.flatMap(({ recall }) => recall === null ? [] : [recall])),
      mrrAt5: mean(items.flatMap(({ reciprocalRank }) => reciprocalRank === null ? [] : [reciprocalRank])),
      violations: items.reduce((sum, { violations }) => sum + violations.length, 0),
    });
    return [mode, { ...measures(rows), holdout: measures(held) }];
  }));
  return { fixtures: { original: original.version, holdout: holdout.version }, k, count: cases.length,
    semantic: [...semanticStates], metrics, cases: modeResults };
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const semantic = !process.argv.includes("--no-semantic");
  const result = await evaluate(semantic);
  console.log(JSON.stringify(result, null, 2));
  if ((semantic && !result.semantic.includes("ready"))
    || result.cases.mixed.some(({ violations, missedThreshold }) => violations.length || missedThreshold)) process.exitCode = 1;
}
