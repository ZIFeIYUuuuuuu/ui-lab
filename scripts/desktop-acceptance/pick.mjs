import { session, sleep, evidence } from "./session.mjs";
const s = await session("cdp");
s.app.on("console", (entry) => {
  if (entry.text().startsWith("INSPECT")) console.log(entry.text());
});
try {
  await s.resize(1440, 870);
  await s.mount("Fieldnotes");
  const host = s.app
    .context()
    .pages()
    .find((p) => p !== s.page);
  console.log(
    "pages",
    s.app.context().pages().length,
    "geometry",
    JSON.stringify(await s.geometry()),
  );
  await host.locator(".filter-tabs").waitFor();
  console.log(
    await host.evaluate(() => [
      innerWidth,
      innerHeight,
      visualViewport.width,
      visualViewport.scale,
      devicePixelRatio,
    ]),
  );
  await s.capture(evidence + "/phase2/mounted.png");
  await s.button("拾取").click();
  await s.waitFor((state) => state.picking);
  const rect = await host
    .locator(".filter-tabs button:nth-child(2)")
    .boundingBox();
  const scale =
    (await s.geometry()).views[0].bounds.width /
    (await host.evaluate(() => innerWidth));
  rect.x *= scale;
  rect.y *= scale;
  console.log("position", rect, scale);
  await s.app.evaluate(({ webContents }) => {
    const guest = webContents
      .getAllWebContents()
      .find((wc) => wc.debugger.isAttached());
    guest.debugger.on("message", async (_e, m, p) => {
      if (m !== "Overlay.inspectNodeRequested") return;
      const { object } = await guest.debugger.sendCommand("DOM.resolveNode", {
        backendNodeId: p.backendNodeId,
      });
      console.log("INSPECT", object.className, p.backendNodeId);
    });
  });
  await host.mouse.move(rect.x + 10, rect.y + 9);
  await sleep(160);
  await s.capture(evidence + "/phase2/inspecting.png");
  await host.mouse.click(rect.x + 10, rect.y + 9);
  await sleep(600);
  const result = await s.state();
  console.log(
    "after",
    result.picking,
    result.target?.selector,
    result.target?.parentGroups,
    result.notice?.message,
    result.metrics,
  );
  console.log("shell errors", s.errors);
  console.log(
    "inspect-mode checks",
    await s.app.evaluate(async ({ webContents }) => {
      const host = webContents
        .getAllWebContents()
        .find((wc) => wc.debugger.isAttached());
      const results = [];
      for (const settings of [
        { mode: "none" },
        { mode: "none", highlightConfig: {} },
        { mode: "searchForNode", highlightConfig: { showInfo: false } },
        { mode: "none", highlightConfig: { showInfo: false } },
      ]) {
        try {
          await host.debugger.sendCommand("Overlay.setInspectMode", settings);
          results.push("ok");
        } catch (error) {
          results.push(error.message.slice(0, 210));
        }
      }
      return results;
    }),
  );
  await s.capture(evidence + "/phase2/picked.png");
} finally {
  await s.close();
}
