import type { Prisma } from "@prisma/client";
import type { InvoiceSearchFilters } from "./invoices.types";

export type InvoiceWithDetails = Prisma.InvoiceGetPayload<{
  include: {
    patient: {
      select: { id: true; patientId: true; firstName: true; lastName: true; phone: true };
    };
    lines: true;
  };
}>;

export type ChargeSheetForInvoice = Prisma.ChargeSheetGetPayload<{
  include: {
    charges: true;
  };
}>;

export interface InvoiceRepository {
  create(data: Prisma.InvoiceCreateInput): Promise<InvoiceWithDetails>;
  findById(hospitalId: string, id: string): Promise<InvoiceWithDetails | null>;
  findByIdentifier(hospitalId: string, identifier: string): Promise<InvoiceWithDetails | null>;
  search(input: InvoiceSearchFilters): Promise<{
    readonly content: readonly InvoiceWithDetails[];
    readonly totalElements: number;
  }>;
  updateStatus(
    hospitalId: string,
    id: string,
    expectedVersion: number,
    data: Prisma.InvoiceUpdateInput
  ): Promise<InvoiceWithDetails>;
  findChargeSheetForInvoice(
    hospitalId: string,
    chargeSheetId: string
  ): Promise<ChargeSheetForInvoice | null>;
  countActiveInvoicesForChargeSheet(hospitalId: string, chargeSheetId: string): Promise<number>;
  countFinancialActivity(hospitalId: string, invoiceId: string): Promise<number>;
  generateInvoiceNumber(hospitalId: string): Promise<string>;
}

export interface InvoiceLineRepository {
  countByChargeIds(hospitalId: string, chargeIds: readonly string[]): Promise<number>;
}
