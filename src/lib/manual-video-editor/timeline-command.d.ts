import type { MediaCatalog, TimelineCommand, TimelineDocument } from "./timeline-domain";
export declare function executeTimelineCommand(document: TimelineDocument, mediaCatalog: MediaCatalog, command: TimelineCommand): TimelineDocument;
export declare function validateTimelineDocument(document: TimelineDocument, mediaCatalog: MediaCatalog): void;
