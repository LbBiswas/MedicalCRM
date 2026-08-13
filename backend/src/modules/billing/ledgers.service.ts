import { LedgerEventType, type Prisma } from "@prisma/client";
import { BusinessRuleError, NotFoundError } from "../../shared/errors/app-error";
import { PrismaLedgerRepository } from "./ledgers.repository";
import type {
  LedgerRecord,
  LedgerRepository,
  LedgerSearchFilters
} from "./ledgers.repository.interface";

export interface LedgerServiceContext {
  readonly hospitalId: string;
  readonly actorUserId?: string;
  readonly correlationId?: string;
}

export interface RecordLedgerEventInput {
  readonly pfaId: string;
  readonly paymentId?: string;
  readonly invoiceId?: string;
  readonly sourceAggregate: string;
  readonly sourceAggregateId: string;
  readonly eventType: LedgerEventType;
  readonly amount: number;
  readonly currencyCode?: string;
  readonly metadata?: Prisma.InputJsonValue;
}

type RepositoryFactory = () => LedgerRepository;

export class LedgerService {
  public constructor(
    private readonly repositoryFactory: RepositoryFactory = () => new PrismaLedgerRepository()
  ) {}

  public recordPayment(
    context: LedgerServiceContext,
    input: Omit<RecordLedgerEventInput, "eventType">
  ) {
    return this.record(context, { ...input, eventType: LedgerEventType.PAYMENT_CREATED });
  }

  public recordAllocation(
    context: LedgerServiceContext,
    input: Omit<RecordLedgerEventInput, "eventType">
  ) {
    return this.record(context, { ...input, eventType: LedgerEventType.PAYMENT_ALLOCATED });
  }

  public recordReceipt(
    context: LedgerServiceContext,
    input: Omit<RecordLedgerEventInput, "eventType">
  ) {
    return this.record(context, { ...input, eventType: LedgerEventType.RECEIPT_ISSUED });
  }

  public recordReceiptReprint(
    context: LedgerServiceContext,
    input: Omit<RecordLedgerEventInput, "eventType">
  ) {
    return this.record(context, { ...input, eventType: LedgerEventType.RECEIPT_REPRINTED });
  }

  public recordRefund(
    context: LedgerServiceContext,
    input: Omit<RecordLedgerEventInput, "eventType">
  ) {
    return this.record(context, { ...input, eventType: LedgerEventType.REFUND_PROCESSED });
  }

  public record(
    context: LedgerServiceContext,
    input: RecordLedgerEventInput
  ): Promise<LedgerRecord> {
    this.ensureHospitalContext(context);
    return this.repositoryFactory().append({
      hospital: { connect: { id: context.hospitalId } },
      pfa: { connect: { id: input.pfaId } },
      payment: input.paymentId ? { connect: { id: input.paymentId } } : undefined,
      invoice: input.invoiceId ? { connect: { id: input.invoiceId } } : undefined,
      sourceAggregate: input.sourceAggregate,
      sourceAggregateId: input.sourceAggregateId,
      eventType: input.eventType,
      amount: input.amount,
      currencyCode: input.currencyCode ?? "INR",
      actorId: context.actorUserId,
      correlationId: context.correlationId,
      metadata: input.metadata
    });
  }

  public findLedger(
    context: LedgerServiceContext,
    sourceAggregate: string,
    sourceAggregateId: string
  ) {
    this.ensureHospitalContext(context);
    return this.repositoryFactory().findBySource(
      context.hospitalId,
      sourceAggregate,
      sourceAggregateId
    );
  }

  public async findLedgerById(context: LedgerServiceContext, id: string): Promise<LedgerRecord> {
    this.ensureHospitalContext(context);
    const ledger = await this.repositoryFactory().findById(context.hospitalId, id);
    if (!ledger) throw new NotFoundError("Ledger entry not found");
    return ledger;
  }

  public searchLedger(
    context: LedgerServiceContext,
    input: Omit<LedgerSearchFilters, "hospitalId">
  ) {
    this.ensureHospitalContext(context);
    return this.repositoryFactory().search({ ...input, hospitalId: context.hospitalId });
  }

  private ensureHospitalContext(context: LedgerServiceContext): void {
    if (!context.hospitalId) throw new BusinessRuleError("Hospital context is required");
  }
}

export const ledgerService = new LedgerService();
