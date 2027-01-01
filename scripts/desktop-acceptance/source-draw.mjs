import { session, evidence, hosts, clean } from "./session.mjs";
import { configure, launch, waitForJob, drag } from "./source-flow.mjs";
import fs from "node:fs";
const name = process.argv[2] || "Fieldnotes";
const folder =
  evidence +
  "/phase3/" +
  (name === "Fieldnotes" ? "fieldnotes" : "moyag") +
  "-draw-" +
  Date.now();
fs.mkdirSync(folder, { recursive: true });
const s = await session("source-check");
try {
  await s.resize(1440, 870);
  console.log(await configure(s, name, 1, undefined, folder));
  await launch(s, 1);
  await s.button("任务").click();
  await waitForJob(s, folder);
  await s.capture(folder + "/candidate.png");
  const gesture = await drag(s, name, 1, 2, folder);
  fs.writeFileSync(folder + "/drag.json", JSON.stringify(gesture, null, 2));
  console.log("drag", gesture);
  await s.capture(folder + "/dragged.png");
} finally {
  console.log("shell errors", s.errors);
  await s.close();
  console.log(
    "clean",
    hosts.map((host) => clean(host)),
  );
}
