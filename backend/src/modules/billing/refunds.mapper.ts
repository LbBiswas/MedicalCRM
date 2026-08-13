import type { RefundResponseDto } from "./refunds.dto";
import type { RefundWithPayment } from "./refunds.repository.interface";

const isoDate = (value: Date): string => value.toISOString();
const nullableIsoDate = (value: Date | null): string | null => (value ? value.toISOString() : null);

export function mapRefund(record: RefundWithPayment): RefundResponseDto {
  return {
    id: record.id,
    paymentId: record.paymentId,
    invoiceId: record.invoiceId,
    pfaId: record.payment.pfaId,
    refundNumber: record.refundNumber,
    status: record.status,
    amount: Number(record.amount),
    reason: record.reason,
    completedAt: nullableIsoDate(record.completedAt),
    createdBy: record.createdBy,
    updatedBy: record.updatedBy,
    createdAt: isoDate(record.createdAt),
    updatedAt: isoDate(record.updatedAt),
    version: record.version,
    payment: {
      id: record.payment.id,
      pfaId: record.payment.pfaId,
      invoiceId: record.payment.invoiceId,
      paymentNumber: record.payment.paymentNumber,
      status: record.payment.status,
      paymentMethod: record.payment.paymentMethod,
      amount: Number(record.payment.amount),
      availableAllocationAmount: Number(record.payment.availableAllocationAmount),
      paymentDate: isoDate(record.payment.paymentDate),
      version: record.payment.version
    }
  };
}
