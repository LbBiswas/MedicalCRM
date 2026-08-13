import type { Prisma } from "@prisma/client";
import type { RefundSearchFilters } from "./refunds.types";

export type RefundWithPayment = Prisma.RefundGetPayload<{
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
        availableAllocationAmount: true;
        paymentDate: true;
        version: true;
        pfa: { select: { id: true; status: true } };
      };
    };
  };
}>;

export type PaymentForRefund = Prisma.PaymentGetPayload<{
  include: {
    pfa: { select: { id: true; status: true } };
  };
}>;

export interface RefundRepository {
  create(data: Prisma.RefundCreateInput): Promise<RefundWithPayment>;
  findById(hospitalId: string, id: string): Promise<RefundWithPayment | null>;
  findPaymentForRefund(hospitalId: string, paymentId: string): Promise<PaymentForRefund | null>;
  sumReservedRefunds(hospitalId: string, paymentId: string): Promise<number>;
  countDuplicateRequestedRefund(
    hospitalId: string,
    paymentId: string,
    amount: number,
    reason: string
  ): Promise<number>;
  search(input: RefundSearchFilters): Promise<{
    readonly content: readonly RefundWithPayment[];
    readonly totalElements: number;
  }>;
  generateRefundNumber(hospitalId: string): Promise<string>;
}
