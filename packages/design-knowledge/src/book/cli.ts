import { isDeepStrictEqual } from "node:util";
import { resolve } from "node:path";
import { readSnapshot, writeSnapshot } from "../ingestion/store.ts";
import { integrateBook, readRefactoringBook } from "./import.ts";

try {
  const [file, ...args] = process.argv.slice(2);
  if (!file || args.some((arg) => arg !== "--check")) throw new Error("用法：ingest-book <本地 PDF 路径> [--check]");
  const before = await readSnapshot();
  const book = await readRefactoringBook(resolve(file), new Date().toISOString());
  const after = integrateBook(before, book);
  const unchanged = isDeepStrictEqual(before, after);
  if (args.includes("--check") && !unchanged) throw new Error("书籍快照与已核验的导入结果不一致");
  if (!args.includes("--check") && !unchanged) await writeSnapshot(after, before);
  console.log(JSON.stringify({ sourceId: book.sourceId, pages: book.totalPages, chapters: book.chapterIndex.length,
    sections: book.chapterIndex.flatMap(({ sections }) => sections).length,
    evidence: book.evidence.length, visuals: book.evidence.filter((evidence) => evidence.visual).length, unchanged }, null, 2));
} catch (error) {
  console.error(error instanceof Error ? error.message : error);
  process.exitCode = 1;
}
