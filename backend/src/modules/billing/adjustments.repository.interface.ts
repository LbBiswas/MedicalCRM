import type { Prisma } from "@prisma/client";
import type { AdjustmentSearchFilters } from "./adjustments.types";

export type AdjustmentWithTransaction = Prisma.AdjustmentGetPayload<{
  include: {
    originalTransaction: {
      select: {
        id: true;
        pfaId: true;
        transactionNumber: true;
        transactionType: true;
        amount: true;
        transactionDate: true;
        pfa: { select: { id: true; status: true } };
      };
    };
  };
}>;

export type TransactionForAdjustment = Prisma.FinancialTransactionGetPayload<{
  include: {
    pfa: { select: { id: true; status: true } };
  };
}>;

export interface AdjustmentRepository {
  create(data: Prisma.AdjustmentCreateInput): Promise<AdjustmentWithTransaction>;
  findById(hospitalId: string, id: string): Promise<AdjustmentWithTransaction | null>;
  findTransactionForAdjustment(
    hospitalId: string,
    transactionId: string
  ): Promise<TransactionForAdjustment | null>;
  countDuplicateRequestedAdjustment(
    hospitalId: string,
    originalTransactionId: string,
    amount: number,
    reason: string
  ): Promise<number>;
  search(input: AdjustmentSearchFilters): Promise<{
    readonly content: readonly AdjustmentWithTransaction[];
    readonly totalElements: number;
  }>;
  generateAdjustmentNumber(hospitalId: string): Promise<string>;
}
