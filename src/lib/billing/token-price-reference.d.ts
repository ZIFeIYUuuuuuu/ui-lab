export interface TokenPriceReference {
    model: string;
    provider: string;
    price: string;
    terms: string;
    source?: string;
    visibility: "public" | "admin";
}
export declare function listTokenPriceReferences(includeRestricted: boolean): TokenPriceReference[];
