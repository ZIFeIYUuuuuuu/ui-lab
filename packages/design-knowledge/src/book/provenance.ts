import type { BookReference, BookSource } from "./schema.ts";

export function bookLocator(sourceId: string, pdfPage: number) {
  return `local-book:${sourceId}#page=${pdfPage}`;
}

export function bookReferenceMatches(book: BookSource | undefined, ref: BookReference) {
  if (!book || book.sourceId !== ref.sourceId || book.contentHash !== ref.contentHash
    || book.authors.join(" & ") !== ref.author || ref.locator !== bookLocator(ref.sourceId, ref.pdfPage)) return false;
  const evidence = book.evidence.find(({ id }) => id === ref.evidenceReference);
  const chapter = book.chapterIndex.find(({ id }) => id === ref.chapterId);
  if (!evidence || !chapter || ref.pdfPage < chapter.pdfStart || ref.pdfPage > chapter.pdfEnd
    || evidence.chapterId !== ref.chapterId || evidence.pdfPage !== ref.pdfPage
    || evidence.printedPage !== ref.printedPage || evidence.sectionTitle !== ref.sectionTitle) return false;
  const section = chapter.sections.filter((item) => item.pdfPage <= ref.pdfPage).at(-1);
  return section?.sectionTitle === ref.sectionTitle && ref.printedPage >= section.printedPage
    && ref.printedPage <= chapter.printedEnd && /^[a-f0-9]{64}$/u.test(evidence.pageTextHash);
}
