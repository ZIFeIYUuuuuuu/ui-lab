"use client";

import { useEffect, useState } from "react";
import { resolveRenderOutputPlaybackUrl } from "@/lib/script-driven-editing/client";

type PlaybackState = Readonly<{
  jobId: string | null;
  url: string | null;
  loading: boolean;
  error: string | null;
}>;

const EMPTY_STATE: PlaybackState = { jobId: null, url: null, loading: false, error: null };
const REFRESH_MARGIN_MS = 30_000;
const RETRY_DELAY_MS = 10_000;

export function useRenderOutputPlayback(projectId: string, renderJobId: string | null, enabled = true) {
  const [state, setState] = useState<PlaybackState>(EMPTY_STATE);

  useEffect(() => {
    let cancelled = false;
    let timer: ReturnType<typeof setTimeout> | undefined;
    if (!enabled || !renderJobId) {
      queueMicrotask(() => { if (!cancelled) setState(EMPTY_STATE); });
      return () => { cancelled = true; };
    }

    const load = async () => {
      setState((current) => ({ jobId: renderJobId, url: current.jobId === renderJobId ? current.url : null, loading: true, error: null }));
      try {
        const playback = await resolveRenderOutputPlaybackUrl(projectId, renderJobId);
        if (cancelled) return;
        setState({ jobId: renderJobId, url: playback.url, loading: false, error: null });
        const refreshIn = Math.max(1_000, playback.expiresAt - Date.now() - REFRESH_MARGIN_MS);
        timer = setTimeout(() => void load(), refreshIn);
      } catch (error) {
        if (cancelled) return;
        setState({ jobId: renderJobId, url: null, loading: false, error: error instanceof Error ? error.message : "成片播放凭证获取失败" });
        timer = setTimeout(() => void load(), RETRY_DELAY_MS);
      }
    };
    void load();
    return () => {
      cancelled = true;
      if (timer !== undefined) clearTimeout(timer);
    };
  }, [enabled, projectId, renderJobId]);

  return state.jobId === renderJobId ? state : EMPTY_STATE;
}
