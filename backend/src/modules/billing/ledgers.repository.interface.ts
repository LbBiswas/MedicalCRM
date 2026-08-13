import type { LedgerEventType, Prisma } from "@prisma/client";

export type LedgerRecord = Prisma.LedgerGetPayload<{
  include: {
    pfa: { select: { id: true; pfaNumber: true; status: true } };
    payment: { select: { id: true; paymentNumber: true; status: true; amount: true } };
    invoice: { select: { id: true; invoiceNumber: true; status: true; outstandingAmount: true } };
  };
}>;

export interface LedgerSearchFilters {
  readonly hospitalId: string;
  readonly pfaId?: string;
  readonly paymentId?: string;
  readonly invoiceId?: string;
  readonly sourceAggregate?: string;
  readonly sourceAggregateId?: string;
  readonly eventType?: LedgerEventType;
  readonly correlationId?: string;
  readonly eventFrom?: Date;
  readonly eventTo?: Date;
  readonly page: number;
  readonly size: number;
  readonly sortBy?: keyof Prisma.LedgerOrderByWithRelationInput;
  readonly sortDirection?: Prisma.SortOrder;
}

export interface LedgerRepository {
  append(data: Prisma.LedgerCreateInput): Promise<LedgerRecord>;
  findById(hospitalId: string, id: string): Promise<LedgerRecord | null>;
  findBySource(
    hospitalId: string,
    sourceAggregate: string,
    sourceAggregateId: string,
    eventType?: LedgerEventType
  ): Promise<readonly LedgerRecord[]>;
  findByPfa(hospitalId: string, pfaId: string): Promise<readonly LedgerRecord[]>;
  findByHospital(hospitalId: string): Promise<readonly LedgerRecord[]>;
  findByCorrelationId(hospitalId: string, correlationId: string): Promise<readonly LedgerRecord[]>;
  findByEventType(hospitalId: string, eventType: LedgerEventType): Promise<readonly LedgerRecord[]>;
  search(input: LedgerSearchFilters): Promise<{
    readonly content: readonly LedgerRecord[];
    readonly totalElements: number;
  }>;
  paginate(input: LedgerSearchFilters): Promise<{
    readonly content: readonly LedgerRecord[];
    readonly totalElements: number;
  }>;
  count(where: Prisma.LedgerWhereInput): Promise<number>;
}
