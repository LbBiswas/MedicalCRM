import type { PaymentWithAllocations } from "./payments.repository.interface";
import type { PaymentResponseDto } from "./payments.dto";

const isoDate = (value: Date): string => value.toISOString();
const optionalIsoDate = (value: Date | null): string | null => (value ? value.toISOString() : null);

export function mapPayment(record: PaymentWithAllocations): PaymentResponseDto {
  return {
    id: record.id,
    pfaId: record.pfaId,
    invoiceId: record.invoiceId,
    currencyId: record.currencyId,
    currencyCode: record.currencyCode,
    paymentNumber: record.paymentNumber,
    status: record.status,
    paymentMethod: record.paymentMethod,
    amount: Number(record.amount),
    availableAllocationAmount: Number(record.availableAllocationAmount),
    externalReference: record.externalReference,
    paymentDate: isoDate(record.paymentDate),
    settlementStatus: record.settlementStatus,
    completedBy: record.completedBy,
    completedAt: optionalIsoDate(record.completedAt),
    createdAt: isoDate(record.createdAt),
    updatedAt: isoDate(record.updatedAt),
    version: record.version,
    allocations: record.allocations.map((allocation) => ({
      id: allocation.id,
      paymentId: allocation.paymentId,
      invoiceId: allocation.invoiceId,
      allocationNumber: allocation.allocationNumber,
      amount: Number(allocation.amount),
      allocationDate: isoDate(allocation.allocationDate),
      reason: allocation.reason,
      createdBy: allocation.createdBy,
      createdAt: isoDate(allocation.createdAt)
    }))
  };
}
