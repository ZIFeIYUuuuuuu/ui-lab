"use client";

import { useEffect, useState } from "react";
import { authFetch } from "@/store/auth";

type PlaybackState = Readonly<{ source: string | null; url: string | null; loading: boolean; error: string | null }>;

const EMPTY_STATE: PlaybackState = { source: null, url: null, loading: false, error: null };
const REFRESH_MARGIN_MS = 30_000;
const RETRY_DELAY_MS = 10_000;
const PROTECTED_API_MEDIA_PREFIXES = ["/api/asset-files/", "/api/uploads/"] as const;
const SOURCE_MEDIA_IMAGE_PATH = /^\/api\/video\/editing\/projects\/[^/]+\/source-media\/[^/]+\/(?:thumbnail|preview)$/u;

class MediaReadTimeout extends Error {}

async function readMedia<T>(url: string, read: (response: Response) => Promise<T>, signal?: AbortSignal, timeoutMs = 15_000): Promise<T> {
  const controller = new AbortController();
  const cancel = () => controller.abort(signal?.reason);
  if (signal?.aborted) cancel();
  else signal?.addEventListener("abort", cancel, { once: true });
  let timedOut = false;
  const timer = setTimeout(() => { timedOut = true; controller.abort(); }, timeoutMs);
  try {
    const response = await authFetch(url, { cache: "no-store", signal: controller.signal });
    if (!response.ok) throw new Error(`素材读取失败（${response.status}）`);
    return await read(response);
  } catch (error) {
    if (timedOut) throw new MediaReadTimeout("素材读取超时，请检查网络后重试");
    throw error;
  } finally {
    clearTimeout(timer);
    signal?.removeEventListener("abort", cancel);
  }
}

export function sameOriginApiMediaUrl(value: string) {
  if (typeof window === "undefined") return value;
  try {
    const url = new URL(value, window.location.origin);
    if (url.origin === window.location.origin || !url.pathname.startsWith("/api/")) return value;
    const proxyTarget = process.env.NEXT_PUBLIC_API_PROXY_TARGET?.trim();
    const proxyOrigin = proxyTarget ? new URL(proxyTarget).origin : null;
    if (proxyOrigin && url.origin === proxyOrigin) {
      return `${url.pathname}${url.search}${url.hash}`;
    }
  } catch {
    return value;
  }
  return value;
}

export function isProtectedApiMediaUrl(value: string) {
  try {
    const url = new URL(value, typeof window === "undefined" ? "http://local" : window.location.origin);
    return PROTECTED_API_MEDIA_PREFIXES.some((prefix) => url.pathname.startsWith(prefix))
      || SOURCE_MEDIA_IMAGE_PATH.test(url.pathname);
  } catch {
    return false;
  }
}

export function sourceMediaPreviewTicketUrl(playbackUrl: string) {
  const match = /^(.*\/api\/video\/editing\/projects\/[^/]+\/source-media\/[^/]+\/)preview(?:\?.*)?$/.exec(sameOriginApiMediaUrl(playbackUrl));
  return match ? `${match[1]}preview-ticket` : null;
}

export async function resolveSourceMediaPlaybackUrl(playbackUrl: string, signal?: AbortSignal) {
  const resolvedPlaybackUrl = sameOriginApiMediaUrl(playbackUrl);
  const ticketUrl = sourceMediaPreviewTicketUrl(resolvedPlaybackUrl);
  if (!ticketUrl) return { url: resolvedPlaybackUrl, expiresAt: null } as const;
  const payload = await readMedia(ticketUrl, (response) => response.json(), signal) as { ticket?: string; expiresAt?: number };
  if (!payload.ticket || typeof payload.ticket !== "string") throw new Error("素材播放凭证无效");
  if (!Number.isSafeInteger(payload.expiresAt) || payload.expiresAt! <= Date.now()) throw new Error("素材播放凭证有效期无效");
  return { url: `${resolvedPlaybackUrl}${resolvedPlaybackUrl.includes("?") ? "&" : "?"}ticket=${encodeURIComponent(payload.ticket)}`, expiresAt: payload.expiresAt! } as const;
}

export function useSourceMediaPlayback(playbackUrl: string | null) {
  const [retryVersion, setRetryVersion] = useState(0);
  const [state, setState] = useState<PlaybackState>(EMPTY_STATE);

  useEffect(() => {
    let cancelled = false;
    let timer: ReturnType<typeof setTimeout> | undefined;
    let objectUrl: string | null = null;
    const controller = new AbortController();
    if (!playbackUrl) {
      queueMicrotask(() => { if (!cancelled) setState(EMPTY_STATE); });
      return () => { cancelled = true; };
    }

    const load = async () => {
      if (objectUrl) {
        URL.revokeObjectURL(objectUrl);
        objectUrl = null;
      }
      setState((current) => ({ source: playbackUrl, url: current.source === playbackUrl ? current.url : null, loading: true, error: null }));
      const authenticatedUrl = sameOriginApiMediaUrl(playbackUrl);
      try {
        if (!sourceMediaPreviewTicketUrl(authenticatedUrl) && isProtectedApiMediaUrl(authenticatedUrl)) {
          const blob = await readMedia(authenticatedUrl, (response) => response.blob(), controller.signal, 60_000);
          if (!blob.size) throw new Error("素材文件为空");
          objectUrl = URL.createObjectURL(blob);
          if (cancelled) {
            URL.revokeObjectURL(objectUrl);
            objectUrl = null;
            return;
          }
          setState({ source: playbackUrl, url: objectUrl, loading: false, error: null });
          return;
        }
        const playback = await resolveSourceMediaPlaybackUrl(playbackUrl, controller.signal);
        if (cancelled) return;
        setState({ source: playbackUrl, url: playback.url, loading: false, error: null });
        if (playback.expiresAt !== null) {
          const refreshIn = Math.max(1_000, playback.expiresAt - Date.now() - REFRESH_MARGIN_MS);
          timer = setTimeout(() => void load(), refreshIn);
        }
      } catch (error) {
        if (cancelled) return;
        if (error instanceof MediaReadTimeout) {
          setState({ source: playbackUrl, url: null, loading: false, error: error.message });
          timer = setTimeout(() => void load(), RETRY_DELAY_MS);
          return;
        }
        try {
          const blob = await readMedia(authenticatedUrl, (response) => response.blob(), controller.signal, 60_000);
          if (!blob.size) throw new Error("素材文件为空");
          objectUrl = URL.createObjectURL(blob);
          if (cancelled) {
            URL.revokeObjectURL(objectUrl);
            objectUrl = null;
            return;
          }
          setState({ source: playbackUrl, url: objectUrl, loading: false, error: null });
        } catch (fallbackError) {
          if (cancelled) return;
          const message = fallbackError instanceof Error ? fallbackError.message : error instanceof Error ? error.message : "素材暂时无法播放";
          setState({ source: playbackUrl, url: null, loading: false, error: message });
          timer = setTimeout(() => void load(), RETRY_DELAY_MS);
        }
      }
    };
    void load();
    return () => {
      cancelled = true;
      controller.abort();
      if (timer !== undefined) clearTimeout(timer);
      if (objectUrl) URL.revokeObjectURL(objectUrl);
    };
  }, [playbackUrl, retryVersion]);

  const current = state.source === playbackUrl ? state : EMPTY_STATE;
  return { ...current, retry: () => setRetryVersion((value) => value + 1) } as const;
}
