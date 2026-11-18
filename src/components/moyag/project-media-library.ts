import type { ProjectMediaItem } from "@/lib/script-driven-editing/client";

/**
 * The manual editor has one project-wide media surface. Render outputs are
 * project media too, so keep them beside uploads, canvas assets, and generated
 * files instead of maintaining a second “cut library” entry point.
 */
export function editableProjectMediaItems(items: readonly ProjectMediaItem[]): readonly ProjectMediaItem[] {
  return items;
}
