import type { AdjustmentResponseDto } from "./adjustments.dto";
import type { AdjustmentWithTransaction } from "./adjustments.repository.interface";

const isoDate = (value: Date): string => value.toISOString();
const nullableIsoDate = (value: Date | null): string | null => (value ? value.toISOString() : null);

export function mapAdjustment(record: AdjustmentWithTransaction): AdjustmentResponseDto {
  return {
    id: record.id,
    originalTransactionId: record.originalTransactionId,
    pfaId: record.originalTransaction.pfaId,
    adjustmentNumber: record.adjustmentNumber,
    status: record.status,
    amount: Number(record.amount),
    reason: record.reason,
    appliedAt: nullableIsoDate(record.appliedAt),
    createdBy: record.createdBy,
    updatedBy: record.updatedBy,
    createdAt: isoDate(record.createdAt),
    updatedAt: isoDate(record.updatedAt),
    version: record.version,
    originalTransaction: {
      id: record.originalTransaction.id,
      pfaId: record.originalTransaction.pfaId,
      transactionNumber: record.originalTransaction.transactionNumber,
      transactionType: record.originalTransaction.transactionType,
      amount: Number(record.originalTransaction.amount),
      transactionDate: isoDate(record.originalTransaction.transactionDate)
    }
  };
}
