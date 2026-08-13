import type { Prisma } from "@prisma/client";
import type { ReceiptSearchFilters } from "./receipts.types";

export type ReceiptWithPayment = Prisma.ReceiptGetPayload<{
  include: {
    payment: {
      select: {
        id: true;
        pfaId: true;
        invoiceId: true;
        paymentNumber: true;
        status: true;
        paymentMethod: true;
        amount: true;
        paymentDate: true;
      };
    };
  };
}>;

export type PaymentForReceipt = Prisma.PaymentGetPayload<{
  include: {
    pfa: { select: { id: true; status: true } };
  };
}>;

export interface ReceiptRepository {
  create(data: Prisma.ReceiptCreateInput): Promise<ReceiptWithPayment>;
  findById(hospitalId: string, id: string): Promise<ReceiptWithPayment | null>;
  findPaymentForReceipt(hospitalId: string, paymentId: string): Promise<PaymentForReceipt | null>;
  findLatestReceiptForPayment(
    hospitalId: string,
    paymentId: string
  ): Promise<ReceiptWithPayment | null>;
  countIssuedReceiptsForPayment(hospitalId: string, paymentId: string): Promise<number>;
  search(input: ReceiptSearchFilters): Promise<{
    readonly content: readonly ReceiptWithPayment[];
    readonly totalElements: number;
  }>;
  generateReceiptNumber(hospitalId: string): Promise<string>;
}
