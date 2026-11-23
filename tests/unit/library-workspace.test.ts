import { expect, test } from "vitest";
import { filterLibraries, libraryCatalog, libraryDetails } from "../../apps/web/src/app/libraries/catalog.ts";

test("catalog counts all indexed libraries and component-level access", () => {
  const catalog = libraryCatalog();
  expect(catalog).toHaveLength(6);
  expect(catalog.reduce((sum, entry) => sum + entry.componentCount, 0)).toBe(127);
  expect(catalog.reduce((sum, entry) => sum + entry.readableCount, 0)).toBe(110);
  expect(catalog.find(({ library }) => library.id === "shadcn-ui")).toMatchObject({
    componentCount: 40, readableCount: 24, library: { license: { id: "MIT" } },
  });
});

test("name search matches both library and Registry components; filters compose", () => {
  const cards = filterLibraries({ q: "  CARD ", category: "card", framework: "React", sort: "count" });
  expect(cards[0].library.id).toBe("shadcn-ui");
  expect(cards.every(({ categories, library }) => categories.includes("card") && library.framework === "React")).toBe(true);
  expect(filterLibraries({ q: "sHaDcN" }).map(({ library }) => library.id)).toEqual(["shadcn-ui"]);
  expect(filterLibraries({ q: "Card", license: "OPEN_CORE_PAID_EXTENSIONS" }).map(({ library }) => library.id)).toEqual(["magic-ui"]);
  expect(filterLibraries({ license: "MIT" })).toHaveLength(6);
  expect(filterLibraries({ framework: "Vue" })).toEqual([]);
});

test("library detail keeps restricted entries at metadata and links to official docs", () => {
  const detail = libraryDetails("shadcn-ui");
  expect(detail?.components).toHaveLength(40);
  const dialog = detail?.components.find(({ id }) => id === "shadcn-ui/dialog");
  expect(dialog).toMatchObject({ sourceAccess: "metadata-only", licenseId: "MIT", documentationUrl: "https://ui.shadcn.com/docs/components/radix/dialog" });
  expect(dialog).not.toHaveProperty("sourceFiles");
  expect(libraryDetails("made-up-library")).toBeUndefined();
});
