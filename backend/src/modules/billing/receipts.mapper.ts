import type { ReceiptWithPayment } from "./receipts.repository.interface";
import type { ReceiptResponseDto } from "./receipts.dto";

const isoDate = (value: Date): string => value.toISOString();

export function mapReceipt(record: ReceiptWithPayment): ReceiptResponseDto {
  return {
    id: record.id,
    paymentId: record.paymentId,
    invoiceId: record.invoiceId,
    pfaId: record.payment.pfaId,
    receiptNumber: record.receiptNumber,
    status: record.status,
    receiptAmount: Number(record.receiptAmount),
    issuedBy: record.issuedBy,
    issuedAt: isoDate(record.issuedAt),
    isReissue: record.isReissue,
    createdAt: isoDate(record.createdAt),
    payment: {
      id: record.payment.id,
      pfaId: record.payment.pfaId,
      invoiceId: record.payment.invoiceId,
      paymentNumber: record.payment.paymentNumber,
      status: record.payment.status,
      paymentMethod: record.payment.paymentMethod,
      amount: Number(record.payment.amount),
      paymentDate: isoDate(record.payment.paymentDate)
    }
  };
}
