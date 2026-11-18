export interface CreditWorkspaceEntry {
    id: string;
    time: Date;
    reason: string;
    delta: number;
    balanceAfter: number;
    model: string | null;
}
export interface TokenWorkspaceEntry {
    id: string;
    time: Date;
    operation: string;
    model: string | null;
    inputTokens: number | null;
    outputTokens: number | null;
    totalTokens: number | null;
    cachedTokens: number | null;
    thinkingTokens: number | null;
}
type Boundary = {
    id: string;
    time: Date;
};
export declare function readWorkspaceCursor(value: string | null): Boundary | null;
export declare function getCreditWorkspacePage(userId: string, before: Boundary | null): Promise<{
    items: Boundary[];
    nextCursor: any;
} | {
    currentBalance: any;
    items: Boundary[];
    nextCursor: any;
}>;
export declare function getTokenWorkspacePage(userId: string, before: Boundary | null): Promise<{
    items: Boundary[];
    nextCursor: any;
}>;
export {};
