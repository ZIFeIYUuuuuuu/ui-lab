/**
 * The small, safe public projection of an official Harness event.  Provider
 * reasoning, tool arguments and raw tool output never cross this boundary.
 */
export type PublicAssistantStreamEvent = Readonly<{
    type: "stage" | "text";
    label?: string;
    detail?: string;
    delta?: string;
    progressKey?: string;
}>;
export declare function publicAssistantEventFromOfficialEvent(event: unknown): PublicAssistantStreamEvent | null;
/** One projector per HTTP turn: correlate results without mixing users or runs. */
export declare function createPublicAssistantEventProjector(): (event: unknown) => PublicAssistantStreamEvent | null;
