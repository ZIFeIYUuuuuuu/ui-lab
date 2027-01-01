import { useEffect, useRef, useState } from "react";
import { useLab } from "./ui";

export function Gallery() {
  const {
    catalog,
    state,
    open,
    send,
    setExplorer,
    resolvedTheme,
    setTheme,
    openPalette,
  } = useLab();
  const frame = useRef<HTMLIFrameElement>(null);
  const [origin, setOrigin] = useState("");
  const [error, setError] = useState("");
  const initial = useRef(resolvedTheme);
  useEffect(() => {
    window.workbench
      .gallery()
      .then(setOrigin)
      .catch(() => setError("展厅服务启动失败，请检查本地依赖。"));
  }, []);
  useEffect(() => {
    function receive(event: MessageEvent) {
      if (
        event.source !== frame.current?.contentWindow ||
        event.origin !== origin
      )
        return;
      const { type, id, theme } = event.data ?? {};
      if (type === "gallery-palette") openPalette();
      if (type === "gallery-theme" && (theme === "dark" || theme === "light"))
        setTheme(theme);
      if (type !== "gallery-reference" || !catalog.some((row) => row.id === id))
        return;
      if (!state.active || state.server !== "ready") {
        setError("请先通过项目工作台挂载项目并等待预览就绪。");
        return;
      }
      if (!state.references.includes(id)) send({ type: "reference", id });
      setExplorer(null);
      open("design");
    }
    window.addEventListener("message", receive);
    return () => window.removeEventListener("message", receive);
  }, [catalog, state, open, send, setExplorer, origin, setTheme, openPalette]);
  const sync = () =>
    frame.current?.contentWindow?.postMessage(
      { type: "workbench-theme", theme: resolvedTheme },
      origin,
    );
  useEffect(() => {
    if (origin) sync();
  }, [resolvedTheme, origin]);
  return (
    <section className="lab-gallery" aria-label="组件展厅">
      {error && (
        <button role="alert" onClick={() => setError("")}>
          {error} ×
        </button>
      )}
      {origin ? (
        <iframe
          ref={frame}
          title="组件展厅"
          onLoad={sync}
          allow="clipboard-write"
          sandbox="allow-scripts allow-same-origin allow-forms"
          src={
            origin + "/components/?embed=1&desktop=1&theme=" + initial.current
          }
        />
      ) : (
        !error && "正在打开展厅…"
      )}
    </section>
  );
}
