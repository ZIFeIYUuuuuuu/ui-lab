import { Prisma } from "@prisma/client";
export type HoldClient = Pick<Prisma.TransactionClient, "$queryRaw" | "tokenCreditHold">;
export declare function lockTokenCreditBalance(tx: HoldClient, userId: string): Promise<any>;
export declare function outstandingTokenCredits(tx: HoldClient, userId: string): Promise<any>;
