import type { EvidenceLevel } from "../schemas/index.ts";

export interface BookLocation {
  chapterId: string;
  printedPage: number;
  pdfPage: number;
  sectionTitle: string;
}

export interface BookEvidence extends BookLocation {
  id: string;
  pageTextHash: string;
  visual?: { region: string; before: string; after: string; purpose: string };
}

export interface BookReference extends BookLocation {
  sourceType: "BOOK";
  articleId?: never;
  sectionId?: never;
  sectionHash?: never;
  sourceId: string;
  author: string;
  locator: string;
  evidenceReference: string;
  contentHash: string;
  extractedAt: string;
  evidenceLevel: EvidenceLevel;
}

export interface BookSource {
  sourceId: string;
  sourceType: "BOOK";
  title: string;
  authors: string[];
  edition: string | null;
  language: string;
  totalPages: number;
  localAssetReference: string;
  chapterIndex: Array<{ id: string; title: string; printedStart: number; printedEnd: number;
    pdfStart: number; pdfEnd: number; sections: BookLocation[] }>;
  scannedAt: string;
  contentHash: string;
  reviewStatus: "PENDING_REVIEW";
  evidence: BookEvidence[];
}
