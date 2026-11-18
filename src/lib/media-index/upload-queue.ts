export type UploadQueueSuccess<T, R> = Readonly<{
  item: T;
  status: "succeeded";
  value: R;
}>;

export type UploadQueueFailure<T> = Readonly<{
  item: T;
  status: "failed";
  error: string;
}>;

export type UploadQueueResult<T, R> = UploadQueueSuccess<T, R> | UploadQueueFailure<T>;

export type BrowserMediaKind = "video" | "audio";

const VIDEO_EXTENSIONS = new Set(["mp4", "mov", "m4v", "webm", "avi", "mkv", "ts", "m2ts"]);
const AUDIO_EXTENSIONS = new Set(["mp3", "wav", "m4a", "aac", "flac", "ogg", "opus"]);

export function mediaFileKind(file: Readonly<{ name: string; type: string }>): BrowserMediaKind | null {
  const mime = file.type.trim().toLowerCase();
  if (mime.startsWith("video/")) return "video";
  if (mime.startsWith("audio/")) return "audio";
  const extension = file.name.split(".").at(-1)?.toLowerCase() || "";
  if (VIDEO_EXTENSIONS.has(extension)) return "video";
  if (AUDIO_EXTENSIONS.has(extension)) return "audio";
  return null;
}

export function isSupportedMediaFile(file: Readonly<{ name: string; type: string }>) {
  return mediaFileKind(file) !== null;
}

export function supportedMediaFiles<T extends Readonly<{ name: string; type: string }>>(files: Iterable<T>) {
  return [...files].filter(isSupportedMediaFile);
}

export type UploadQueueOptions<T, R> = Readonly<{
  concurrency?: number;
  onStatus?: (input: Readonly<{
    index: number;
    item: T;
    status: "queued" | "uploading" | "succeeded" | "failed";
    result?: UploadQueueResult<T, R>;
  }>) => void;
}>;

/**
 * Runs independent browser uploads with a hard concurrency bound and keeps
 * result order aligned with the original FileList. A failed item is recorded
 * without cancelling the remaining files.
 */
export async function runBoundedUploadQueue<T, R>(
  items: readonly T[],
  worker: (item: T, index: number) => Promise<R>,
  options: UploadQueueOptions<T, R> = {},
): Promise<readonly UploadQueueResult<T, R>[]> {
  if (!items.length) return [];

  const concurrency = Math.max(1, Math.min(items.length, Math.floor(options.concurrency ?? 2)));
  const results: Array<UploadQueueResult<T, R> | undefined> = Array.from({ length: items.length });
  let nextIndex = 0;

  const consume = async () => {
    while (true) {
      const index = nextIndex++;
      if (index >= items.length) return;
      const item = items[index]!;
      options.onStatus?.({ index, item, status: "uploading" });
      try {
        const value = await worker(item, index);
        const result: UploadQueueSuccess<T, R> = { item, status: "succeeded", value };
        results[index] = result;
        options.onStatus?.({ index, item, status: "succeeded", result });
      } catch (error) {
        const result: UploadQueueFailure<T> = { item, status: "failed", error: error instanceof Error ? error.message : String(error) };
        results[index] = result;
        options.onStatus?.({ index, item, status: "failed", result });
      }
    }
  };

  items.forEach((item, index) => options.onStatus?.({ index, item, status: "queued" }));
  await Promise.all(Array.from({ length: concurrency }, () => consume()));
  return results.filter((result): result is UploadQueueResult<T, R> => Boolean(result));
}
