import type { LedgerEventType, Prisma, PrismaClient } from "@prisma/client";
import { prisma } from "../../database/prisma";
import type { TransactionClient } from "../../database/transaction";
import type {
  LedgerRecord,
  LedgerRepository,
  LedgerSearchFilters
} from "./ledgers.repository.interface";

type TransactionCapableClient = PrismaClient | TransactionClient;

const ledgerInclude = {
  pfa: { select: { id: true, pfaNumber: true, status: true } },
  payment: { select: { id: true, paymentNumber: true, status: true, amount: true } },
  invoice: { select: { id: true, invoiceNumber: true, status: true, outstandingAmount: true } }
} satisfies Prisma.LedgerInclude;

export class PrismaLedgerRepository implements LedgerRepository {
  public constructor(private readonly client: TransactionCapableClient = prisma) {}

  public append(data: Prisma.LedgerCreateInput): Promise<LedgerRecord> {
    return this.client.ledger.create({ data, include: ledgerInclude });
  }

  public findById(hospitalId: string, id: string): Promise<LedgerRecord | null> {
    return this.client.ledger.findFirst({ where: { hospitalId, id }, include: ledgerInclude });
  }

  public findBySource(
    hospitalId: string,
    sourceAggregate: string,
    sourceAggregateId: string,
    eventType?: LedgerEventType
  ): Promise<readonly LedgerRecord[]> {
    return this.client.ledger.findMany({
      where: { hospitalId, sourceAggregate, sourceAggregateId, eventType },
      include: ledgerInclude,
      orderBy: { eventTimestamp: "desc" }
    });
  }

  public findByPfa(hospitalId: string, pfaId: string): Promise<readonly LedgerRecord[]> {
    return this.client.ledger.findMany({
      where: { hospitalId, pfaId },
      include: ledgerInclude,
      orderBy: { eventTimestamp: "desc" }
    });
  }

  public findByHospital(hospitalId: string): Promise<readonly LedgerRecord[]> {
    return this.client.ledger.findMany({
      where: { hospitalId },
      include: ledgerInclude,
      orderBy: { eventTimestamp: "desc" }
    });
  }

  public findByCorrelationId(
    hospitalId: string,
    correlationId: string
  ): Promise<readonly LedgerRecord[]> {
    return this.client.ledger.findMany({
      where: { hospitalId, correlationId },
      include: ledgerInclude,
      orderBy: { eventTimestamp: "desc" }
    });
  }

  public findByEventType(
    hospitalId: string,
    eventType: LedgerEventType
  ): Promise<readonly LedgerRecord[]> {
    return this.client.ledger.findMany({
      where: { hospitalId, eventType },
      include: ledgerInclude,
      orderBy: { eventTimestamp: "desc" }
    });
  }

  public async search(input: LedgerSearchFilters): Promise<{
    readonly content: readonly LedgerRecord[];
    readonly totalElements: number;
  }> {
    const where: Prisma.LedgerWhereInput = {
      hospitalId: input.hospitalId,
      pfaId: input.pfaId,
      paymentId: input.paymentId,
      invoiceId: input.invoiceId,
      sourceAggregate: input.sourceAggregate,
      sourceAggregateId: input.sourceAggregateId,
      eventType: input.eventType,
      correlationId: input.correlationId,
      eventTimestamp:
        input.eventFrom || input.eventTo
          ? {
              gte: input.eventFrom,
              lte: input.eventTo
            }
          : undefined
    };
    const skip = input.page * input.size;
    const orderBy: Prisma.LedgerOrderByWithRelationInput = {
      [input.sortBy ?? "eventTimestamp"]: input.sortDirection ?? "desc"
    };
    const findMany = this.client.ledger.findMany({
      where,
      include: ledgerInclude,
      skip,
      take: input.size,
      orderBy
    });
    const count = this.client.ledger.count({ where });
    const [content, totalElements] =
      "$transaction" in this.client
        ? await this.client.$transaction([findMany, count])
        : await Promise.all([findMany, count]);
    return { content, totalElements };
  }

  public paginate(input: LedgerSearchFilters): Promise<{
    readonly content: readonly LedgerRecord[];
    readonly totalElements: number;
  }> {
    return this.search(input);
  }

  public count(where: Prisma.LedgerWhereInput): Promise<number> {
    return this.client.ledger.count({ where });
  }
}
