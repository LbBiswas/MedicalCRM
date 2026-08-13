import type { AllocationStatus, Prisma } from "@prisma/client";
import type { PaymentSearchFilters } from "./payments.types";

export type PaymentWithAllocations = Prisma.PaymentGetPayload<{
  include: { allocations: { orderBy: { allocationDate: "asc" } } };
}>;

export type InvoiceForPayment = Prisma.InvoiceGetPayload<{
  select: {
    id: true;
    hospitalId: true;
    pfaId: true;
    patientId: true;
    status: true;
    netPayableAmount: true;
    paidAmount: true;
    outstandingAmount: true;
    version: true;
    deletedAt: true;
  };
}>;

export interface PaymentRepository {
  create(data: Prisma.PaymentCreateInput): Promise<PaymentWithAllocations>;
  findById(hospitalId: string, id: string): Promise<PaymentWithAllocations | null>;
  search(input: PaymentSearchFilters): Promise<{
    readonly content: readonly PaymentWithAllocations[];
    readonly totalElements: number;
  }>;
  updateAvailableAmount(
    hospitalId: string,
    id: string,
    expectedVersion: number,
    data: Prisma.PaymentUpdateInput
  ): Promise<PaymentWithAllocations>;
  generatePaymentNumber(hospitalId: string): Promise<string>;
}

export interface PaymentAllocationRepository {
  create(data: PaymentAllocationCreateData): Promise<PaymentWithAllocations>;
  countForPaymentInvoice(hospitalId: string, paymentId: string, invoiceId: string): Promise<number>;
  countForPayment(hospitalId: string, paymentId: string): Promise<number>;
  findInvoice(hospitalId: string, invoiceId: string): Promise<InvoiceForPayment | null>;
  updateInvoiceBalance(
    hospitalId: string,
    invoiceId: string,
    expectedVersion: number,
    data: Prisma.InvoiceUpdateInput
  ): Promise<InvoiceForPayment>;
}

export type PaymentAllocationRecord = Prisma.PaymentAllocationGetPayload<{
  include: {
    payment: { select: { id: true; paymentNumber: true; pfaId: true; status: true; amount: true } };
    invoice: { select: { id: true; invoiceNumber: true; status: true; outstandingAmount: true } };
  };
}>;

export interface PaymentFindManyOptions {
  readonly skip?: number;
  readonly take?: number;
  readonly orderBy?: Prisma.PaymentOrderByWithRelationInput;
}

export type PaymentAllocationCreateData = Omit<Prisma.PaymentAllocationCreateInput, "hospital"> & {
  readonly hospitalId: string;
};

export interface PaymentAllocationSearchFilters {
  readonly hospitalId: string;
  readonly paymentId?: string;
  readonly invoiceId?: string;
  readonly status?: AllocationStatus;
  readonly dateFrom?: Date;
  readonly dateTo?: Date;
  readonly page: number;
  readonly size: number;
  readonly sortBy?: "createdAt" | "updatedAt" | "allocationDate" | "allocationNumber";
  readonly sortDirection?: "asc" | "desc";
}
