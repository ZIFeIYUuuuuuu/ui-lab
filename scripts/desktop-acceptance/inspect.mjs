import { session, sleep, evidence } from "./session.mjs";
const s = await session("inspect");
try {
  await s.resize(1440, 870);
  console.log("initial", s.errors, (await s.state()).connection);
  await s.page
    .locator(".nav-row")
    .filter({ hasText: "Fieldnotes" })
    .first()
    .click();
  for (let i = 0; i < 11; i++) {
    await sleep(i < 4 ? 600 : 1800);
    const state = await s.state();
    const info = await s.app.evaluate(({ webContents, BrowserWindow }) =>
      webContents
        .getAllWebContents()
        .map((wc) => ({
          id: wc.id,
          pid: wc.getOSProcessId(),
          type: wc.getType(),
          loaded: !wc.isLoading(),
          path: wc.getURL().split("?")[0].split("/").at(-1),
          attached: wc.debugger.isAttached(),
          visible: !!BrowserWindow.fromWebContents(wc),
        })),
    );
    console.log(
      state.server,
      state.notice?.message,
      JSON.stringify(info),
      s.errors,
    );
    if (state.server === "ready" || state.server === "error") break;
  }
  console.log(
    (await s.state()).connection,
    await s.geometry(),
    s.app.context().pages().length,
  );
  await s.capture(evidence + "/phase2/diagnostic.png");
} finally {
  await s.close();
}
