"use client";

import { useEffect, useState } from "react";
import { authFetch } from "@/store/auth";

/** A failed read must never look like an empty workspace or overwrite a newer read. */
export function useWorkspaceRead<T>(url: string, identity: string | undefined, valid: (value: unknown) => value is T) {
  const [attempt, setAttempt] = useState(0);
  const [state, setState] = useState<{ key: string; data: T | null; loading: boolean; error: boolean }>({
    key: "", data: null, loading: true, error: false,
  });
  const key = `${identity ?? "anonymous"}:${url}:${attempt}`;
  useEffect(() => {
    let disposed = false;
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 15_000);
    setState({ key, data: null, loading: true, error: false });
    void (async () => {
      try {
        const response = await authFetch(url, { signal: controller.signal });
        if (!response.ok) throw new Error("Read failed");
        const data: unknown = await response.json();
        if (!valid(data)) throw new Error("Invalid response");
        if (!disposed) setState({ key, data, loading: false, error: false });
      } catch {
        if (!disposed) setState({ key, data: null, loading: false, error: true });
      } finally {
        clearTimeout(timeout);
      }
    })();
    return () => { disposed = true; clearTimeout(timeout); controller.abort(); };
  }, [key, url, valid]);
  // Do not display the previous identity/page even for the frame before the effect runs.
  return { ...(state.key === key ? state : { data: null, loading: true, error: false }), retry: () => setAttempt((value) => value + 1) };
}
