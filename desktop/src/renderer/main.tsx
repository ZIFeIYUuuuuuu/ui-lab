import { createRoot } from "react-dom/client";
import { useCallback, useEffect, useState } from "react";
import type { Bootstrap, Command } from "../shared/contracts";
import { Context, type Tab } from "./ui";
import { Gallery } from "./Gallery";
import { Sidebar, Explorer } from "./Projects";
import { QualityPanel } from "./QualityPanel";
import { Knowledge } from "./Knowledge";
import { Inspector } from "./Inspector";
import { Toolbar, Canvas, Footer } from "./Canvas";
import { CommandPalette } from "./CommandPalette";
import { applyInitialTheme, useTheme } from "./theme";
import "./shell.css";
import "./panel.css";
import "./library.css";
import "./journey.css";
import "./palette.css";
import "./theme.css";

applyInitialTheme();

function Studio() {
  const [jump, setJump] = useState<{ id: string }>();
  const [data, setData] = useState<Bootstrap>();
  const [tab, setTab] = useState<Tab>("design");
  const [left, setLeft] = useState(true);
  const [right, setRight] = useState(true);
  const [restore, setRestore] = useState<{
    left: boolean;
    right: boolean;
  } | null>(null);
  const [explorer, setExplorer] = useState<"library" | "discover" | null>(null);
  const [paletteOpen, setPaletteOpen] = useState(false);
  const [failure, setFailure] = useState("");
  const { theme, resolved: resolvedTheme, setTheme, cycleTheme } = useTheme();
  const openPalette = useCallback(() => setPaletteOpen(true), []);
  const closePalette = useCallback(() => setPaletteOpen(false), []);
  const open = useCallback((next: Tab) => {
    setRight(true);
    setTab(next);
  }, []);
  const send = useCallback(
    (command: Command) => {
      if (
        command.type === "mount" ||
        command.type === "discover" ||
        command.type === "directory"
      ) {
        setExplorer(null);
        open("design");
      }
      if (
        command.type === "notes" &&
        (command.action.op === "enter" ||
          command.action.op === "frameNote" ||
          command.action.op === "snapshot")
      ) {
        setExplorer(null);
        open("design");
      }
      if (command.type === "notes" && command.action.op === "batch")
        open("jobs");
      if (
        command.type === "design" &&
        ["page", "frame", "localPart"].includes(command.action.op)
      ) {
        setExplorer(null);
        open("design");
      }
      if (
        (command.type === "pick" || command.type === "parent") &&
        tab !== "studio"
      ) {
        setExplorer(null);
        open("design");
      }
      void window.workbench
        .send(command)
        .catch(() => setFailure("工作台与主进程断开，请重新打开窗口。"));
    },
    [open, tab],
  );
  useEffect(() => {
    let connected = true;
    const stop = window.workbench.listen((state) => {
      if (connected)
        setData((previous) => (previous ? { ...previous, state } : previous));
    });
    window.workbench
      .start()
      .then((initial) => {
        if (connected) setData(initial);
      })
      .catch(() => setFailure("工作台未能初始化，请检查应用日志。"));
    return () => {
      connected = false;
      stop();
    };
  }, []);
  const state = data?.state;
  const expand = () => {
    if (restore) {
      setLeft(restore.left);
      setRight(restore.right);
      setRestore(null);
    } else {
      setRestore({ left, right });
      setLeft(false);
      setRight(false);
    }
  };
  useEffect(() => {
    if (!state?.compare && restore) {
      setLeft(restore.left);
      setRight(restore.right);
      setRestore(null);
    }
  }, [state?.compare, restore]);
  useEffect(() => {
    const stopPalette = window.workbench.onPalette?.(() =>
      setPaletteOpen((was) => !was),
    );
    return () => stopPalette?.();
  }, []);
  useEffect(() => {
    function shortcuts(event: KeyboardEvent) {
      if (
        event.defaultPrevented ||
        event.isComposing ||
        event.keyCode === 229 ||
        event.repeat ||
        !state
      )
        return;
      if (
        event.metaKey &&
        !event.altKey &&
        !event.ctrlKey &&
        !event.shiftKey &&
        event.code === "KeyK"
      ) {
        event.preventDefault();
        setPaletteOpen((was) => !was);
        return;
      }
      if (paletteOpen) return;
      if (
        event.metaKey &&
        !event.altKey &&
        !event.ctrlKey &&
        event.code === "KeyO"
      ) {
        event.preventDefault();
        send({ type: "directory" });
        return;
      }
      if (event.key === "Escape" && explorer) {
        setExplorer(null);
        return;
      }
      if (
        tab === "gallery" ||
        !state.active ||
        state.server !== "ready" ||
        explorer
      )
        return;
      const editable = (event.target as HTMLElement)?.closest?.(
        "input,textarea,select,[contenteditable=true]",
      );
      if (editable) return;
      if (event.altKey && event.code === "KeyP" && !state.demo) {
        event.preventDefault();
        send({
          type: "notes",
          action: { op: state.board ? "pause" : "snapshot" },
        });
        return;
      }
      if (state.board) {
        if (event.key === "Escape")
          send({ type: "notes", action: { op: "leave" } });
        return;
      }
      if (
        tab === "studio" &&
        (event.target as HTMLElement)?.closest?.(".studio-pane")
      )
        return;
      if (event.key === "ArrowLeft" || event.key === "ArrowRight") {
        if (event.metaKey || event.ctrlKey || event.shiftKey) return;
        event.preventDefault();
        send({ type: "flip", step: event.key === "ArrowLeft" ? -1 : 1 });
      } else if (event.altKey && event.code === "KeyA") {
        event.preventDefault();
        send({ type: "pick" });
      } else if (event.key === "Escape" && state.picking)
        send({ type: "escape" });
    }
    document.addEventListener("keydown", shortcuts);
    return () => document.removeEventListener("keydown", shortcuts);
  }, [explorer, paletteOpen, state, send, tab]);

  useEffect(() => {
    if (state?.studio.preview && (tab !== "studio" || !right || explorer))
      send({ type: "studio", action: { op: "reset" } });
  }, [state?.studio.preview, tab, right, explorer, send]);
  if (failure)
    return (
      <p className="boot" role="alert">
        {failure}
      </p>
    );
  if (!data || !state) return <div className="boot">正在连接 UI Lab…</div>;
  const home = !!explorer || !state.active;
  const gallery = tab === "gallery";
  const showRight =
    !gallery &&
    (right || !!state.board) &&
    (!home || tab === "jobs" || tab === "studio" || tab === "knowledge");
  return (
    <Context.Provider
      value={{
        ...data,
        send,
        open,
        tab,
        setExplorer: (page) => {
          if (page && gallery) open("design");
          setExplorer(page);
        },
        jump,
        lookup: (id) => {
          setJump({ id });
          open("knowledge");
        },
        theme,
        resolvedTheme,
        setTheme,
        cycleTheme,
        paletteOpen,
        openPalette,
        closePalette,
      }}
    >
      <div
        className="shell"
        data-home={home}
        data-left={left}
        data-right={showRight}
        data-wide={
          tab === "studio" ||
          tab === "knowledge" ||
          tab === "quality" ||
          tab === "mcp" ||
          (tab === "versions" && !home) ||
          (tab === "diff" && !!state.review)
        }
        data-motion={state.motion}
      >
        <Toolbar
          home={home}
          left={left}
          right={right}
          toggleLeft={() => setLeft(!left)}
          toggleRight={() => setRight(!right)}
        />
        <div className="work-area">
          {left && <Sidebar home={home} discover={explorer === "discover"} />}
          {gallery ? (
            <Gallery />
          ) : home && !state.demo ? (
            <Explorer key={explorer} discover={explorer === "discover"} />
          ) : (
            <Canvas focused={!!restore} expand={expand} />
          )}
          {showRight &&
            (tab === "quality" || tab === "mcp") &&
            !state.board && <QualityPanel key={"quality-" + state.active} />}
          <Knowledge
            visible={showRight && tab === "knowledge" && !state.board}
          />
          <Inspector
            key={state.active ?? "home"}
            visible={
              showRight &&
              (!["quality", "mcp", "knowledge"].includes(tab) || !!state.board)
            }
            collapse={() => setRight(false)}
          />
        </div>
        <Footer />
        <CommandPalette
          open={paletteOpen}
          onClose={closePalette}
          left={left}
          right={right}
          toggleLeft={() => setLeft((was) => !was)}
          toggleRight={() => setRight((was) => !was)}
        />
      </div>
    </Context.Provider>
  );
}
createRoot(document.getElementById("root")!).render(<Studio />);
