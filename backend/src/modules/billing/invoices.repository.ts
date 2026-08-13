import type { Prisma, PrismaClient } from "@prisma/client";
import { prisma } from "../../database/prisma";
import type { TransactionClient } from "../../database/transaction";
import { NUMBER_SEQUENCE_ENTITIES } from "../../shared/number-generator/number-generator.constants";
import { NumberGeneratorService } from "../../shared/number-generator/number-generator.service";
import { INVOICE_NUMBER_PREFIX } from "./invoices.constants";
import type {
  ChargeSheetForInvoice,
  InvoiceLineRepository,
  InvoiceRepository,
  InvoiceWithDetails
} from "./invoices.repository.interface";
import type { InvoiceSearchFilters } from "./invoices.types";

type TransactionCapableClient = PrismaClient | TransactionClient;

const invoiceInclude = {
  patient: { select: { id: true, patientId: true, firstName: true, lastName: true, phone: true } },
  lines: { orderBy: { lineNumber: "asc" as const } }
} satisfies Prisma.InvoiceInclude;

export class PrismaInvoiceRepository implements InvoiceRepository {
  public constructor(
    private readonly client: TransactionCapableClient = prisma,
    private readonly numberGenerator: Pick<
      NumberGeneratorService,
      "generate"
    > = new NumberGeneratorService()
  ) {}

  public create(data: Prisma.InvoiceCreateInput): Promise<InvoiceWithDetails> {
    return this.client.invoice.create({ data, include: invoiceInclude });
  }

  public findById(hospitalId: string, id: string): Promise<InvoiceWithDetails | null> {
    return this.client.invoice.findFirst({
      where: { id, hospitalId, deletedAt: null },
      include: invoiceInclude
    });
  }

  public findByIdentifier(
    hospitalId: string,
    identifier: string
  ): Promise<InvoiceWithDetails | null> {
    const trimmedIdentifier = identifier.trim();
    const identifierFilters: Prisma.InvoiceWhereInput[] = [
      { invoiceNumber: { equals: trimmedIdentifier, mode: "insensitive" } }
    ];
    if (isUuid(trimmedIdentifier)) {
      identifierFilters.unshift({ id: trimmedIdentifier });
    }

    return this.client.invoice.findFirst({
      where: {
        hospitalId,
        deletedAt: null,
        OR: identifierFilters
      },
      include: invoiceInclude
    });
  }

  public async search(input: InvoiceSearchFilters): Promise<{
    readonly content: readonly InvoiceWithDetails[];
    readonly totalElements: number;
  }> {
    const where: Prisma.InvoiceWhereInput = {
      hospitalId: input.hospitalId,
      patientId: input.patientId,
      pfaId: input.pfaId,
      status: input.status,
      deletedAt: null,
      invoiceDate:
        input.dateFrom || input.dateTo
          ? {
              gte: input.dateFrom,
              lte: input.dateTo
            }
          : undefined,
      ...(input.search
        ? {
            OR: [
              { invoiceNumber: { contains: input.search, mode: "insensitive" } },
              { patient: { patientId: { contains: input.search, mode: "insensitive" } } },
              { patient: { firstName: { contains: input.search, mode: "insensitive" } } },
              { patient: { lastName: { contains: input.search, mode: "insensitive" } } }
            ]
          }
        : {})
    };
    const skip = input.page * input.size;
    const orderBy: Prisma.InvoiceOrderByWithRelationInput = {
      [input.sortBy ?? "createdAt"]: input.sortDirection ?? "desc"
    };
    const findMany = this.client.invoice.findMany({
      where,
      include: invoiceInclude,
      skip,
      take: input.size,
      orderBy
    });
    const count = this.client.invoice.count({ where });
    const [content, totalElements] =
      "$transaction" in this.client
        ? await this.client.$transaction([findMany, count])
        : await Promise.all([findMany, count]);
    return { content, totalElements };
  }

  public updateStatus(
    hospitalId: string,
    id: string,
    expectedVersion: number,
    data: Prisma.InvoiceUpdateInput
  ): Promise<InvoiceWithDetails> {
    return this.client.invoice.update({
      where: { id, hospitalId, version: expectedVersion },
      data: { ...data, version: { increment: 1 } },
      include: invoiceInclude
    });
  }

  public findChargeSheetForInvoice(
    hospitalId: string,
    chargeSheetId: string
  ): Promise<ChargeSheetForInvoice | null> {
    return this.client.chargeSheet.findFirst({
      where: { id: chargeSheetId, hospitalId, deletedAt: null },
      include: { charges: { orderBy: { createdAt: "asc" } } }
    });
  }

  public countActiveInvoicesForChargeSheet(
    hospitalId: string,
    chargeSheetId: string
  ): Promise<number> {
    return this.client.invoice.count({
      where: {
        hospitalId,
        deletedAt: null,
        status: { not: "CANCELLED" },
        lines: { some: { charge: { chargeSheetId } } }
      }
    });
  }

  public async countFinancialActivity(hospitalId: string, invoiceId: string): Promise<number> {
    const [payments, allocations, receipts, refunds] = await Promise.all([
      this.client.payment.count({ where: { hospitalId, invoiceId } }),
      this.client.paymentAllocation.count({ where: { invoiceId } }),
      this.client.receipt.count({ where: { invoiceId } }),
      this.client.refund.count({ where: { invoiceId } })
    ]);
    return payments + allocations + receipts + refunds;
  }

  public generateInvoiceNumber(hospitalId: string): Promise<string> {
    const options = isTransactionClient(this.client) ? { client: this.client } : {};
    return this.numberGenerator.generate(
      hospitalId,
      NUMBER_SEQUENCE_ENTITIES.INVOICE,
      INVOICE_NUMBER_PREFIX,
      options
    );
  }
}

export class PrismaInvoiceLineRepository implements InvoiceLineRepository {
  public constructor(private readonly client: TransactionCapableClient = prisma) {}

  public countByChargeIds(hospitalId: string, chargeIds: readonly string[]): Promise<number> {
    return this.client.invoiceLine.count({
      where: {
        chargeId: { in: [...chargeIds] },
        charge: { hospitalId }
      }
    });
  }
}

function isTransactionClient(client: TransactionCapableClient): client is TransactionClient {
  return !("$transaction" in client);
}

function isUuid(value: string): boolean {
  return /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(value);
}
