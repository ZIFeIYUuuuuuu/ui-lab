import { useCallback, useEffect, useState } from "react";
import type { ThemeMode } from "../shared/contracts";

const STORAGE_KEY = "ui-lab:theme";

function readStoredTheme(): ThemeMode {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (raw === "light" || raw === "dark" || raw === "system") return raw;
  } catch {
    /* localStorage unavailable */
  }
  return "system";
}

function resolveTheme(mode: ThemeMode): "light" | "dark" {
  if (mode === "dark" || mode === "light") return mode;
  return window.matchMedia("(prefers-color-scheme: dark)").matches
    ? "dark"
    : "light";
}

export function applyInitialTheme(): ThemeMode {
  const initial = readStoredTheme();
  document.documentElement.dataset.uiTheme = resolveTheme(initial);
  return initial;
}

export function useTheme() {
  const [theme, setThemeState] = useState<ThemeMode>(readStoredTheme);
  const [resolved, setResolved] = useState<"light" | "dark">(() =>
    resolveTheme(readStoredTheme()),
  );

  const setTheme = useCallback((next: ThemeMode) => {
    setThemeState(next);
    try {
      window.localStorage.setItem(STORAGE_KEY, next);
    } catch {
      /* ignore storage errors */
    }
    const nextResolved = resolveTheme(next);
    setResolved(nextResolved);
    document.documentElement.dataset.uiTheme = nextResolved;
    void window.workbench?.send({ type: "theme", theme: next }).catch(() => {});
  }, []);

  useEffect(() => {
    const media = window.matchMedia("(prefers-color-scheme: dark)");
    const sync = () => {
      const nextResolved = resolveTheme(theme);
      setResolved(nextResolved);
      document.documentElement.dataset.uiTheme = nextResolved;
    };
    sync();
    void window.workbench
      ?.send({ type: "theme", theme })
      .catch(() => {});
    media.addEventListener("change", sync);
    return () => media.removeEventListener("change", sync);
  }, [theme]);

  const cycleTheme = useCallback(() => {
    setTheme(
      theme === "system" ? "dark" : theme === "dark" ? "light" : "system",
    );
  }, [theme, setTheme]);

  return { theme, resolved, setTheme, cycleTheme };
}
