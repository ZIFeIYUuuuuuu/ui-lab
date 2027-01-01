import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { evidence } from "./session.mjs";
import { write } from "./receipts.mjs";

const text = (file) => fs.readFileSync(file, "utf8");
const json = (file) => JSON.parse(text(file));
const dir = path.dirname(fileURLToPath(import.meta.url));
const report = json(path.join(evidence, "summary.json"));
const ids = new Set(
  report.journeys.flatMap((row) => row.cards.map((card) => card.thread)),
);
const runs = [];
for (const name of [
  "source-check",
  "transaction-check",
  "final-fieldnotes",
  "final-moyag",
  "local",
  "other-ref",
]) {
  const base = path.resolve("workbench/.local/desktop", name, "runs");
  if (!fs.existsSync(base)) continue;
  for (const id of fs.readdirSync(base)) {
    if (!/^[0-9a-f-]{36}$/.test(id)) continue;
    for (const key of ["A", "B", "C"]) {
      const folder = path.join(base, id, key);
      const file = path.join(folder, "codex.jsonl");
      if (!fs.existsSync(file)) continue;
      const events = text(file)
        .trim()
        .split("\n")
        .filter(Boolean)
        .map((line) => JSON.parse(line));
      const creation = events.find((row) => row.stage === "thread");
      if (!creation || !creation.at.startsWith("2026-12-22")) continue;
      const info = json(path.join(folder, "manifest.json"));
      if (!report.journeys.some((host) => info.revision === host.baseline))
        continue;
      const status = fs.existsSync(path.join(folder, "status.json"))
        ? json(path.join(folder, "status.json"))
        : null;
      runs.push({
        channel: "app-server",
        date: creation.at,
        task: id,
        card: key,
        model: creation.model,
        threadId: creation.threadId,
        turnId: events.find((e) => e.turnId)?.turnId,
        stage: status?.stage ?? events.at(-1)?.stage,
        usage: events.findLast((e) => e.stage === "usage")?.tokens ?? null,
        acceptedJourney: ids.has(creation.threadId),
      });
    }
  }
}
for (const id of [
  "93671119-3906-4da2-968f-cde7457bbb81",
  "e3d544cc-b00b-422a-97f6-7146758d5cca",
  ...json(path.join(evidence, "phase1/codex.json")).map((item) => item.id),
]) {
  const folder = path.resolve("reports/workbench-runs", id);
  const events = text(path.join(folder, "events.jsonl"))
    .trim()
    .split("\n")
    .filter(Boolean)
    .map((line) => JSON.parse(line));
  const meta = events.find((row) => row.type === "thread.started");
  const stats = events.find((row) => row.type === "turn.completed")?.usage;
  runs.push({
    date: meta.at,
    task: id,
    channel: "Web Studio CLI",
    threadId: meta.thread_id,
    stage: json(path.join(folder, "status.json")).status,
    usage: stats ? stats.input_tokens + stats.output_tokens : null,
    acceptedJourney: false,
  });
}
write(
  evidence,
  "codex-runs.json",
  runs.sort((a, b) => a.date.localeCompare(b.date)),
);
const data = {
  ...report,
  journeys: report.journeys.map((row) => ({
    ...row,
    diff: text(path.join(evidence, row.dir, "source.diff")),
  })),
};
const html = text(path.join(dir, "evidence.html")).replace(
  "__REPORT_DATA__",
  () =>
    JSON.stringify(data).replaceAll("<", "\\u003c").replaceAll(">", "\\u003e"),
);
fs.copyFileSync("workbench/mark.png", path.join(evidence, "mark.png"));
fs.writeFileSync(path.join(evidence, "index.html"), html);
console.log(
  "Sessions",
  runs.length,
  "final six",
  runs.filter((item) => item.acceptedJourney).length,
  "rendered",
  html.length,
);
