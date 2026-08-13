import { PaymentStatus, RefundStatus, type Prisma } from "@prisma/client";
import { runInTransaction, type TransactionClient } from "../../database/transaction";
import { BusinessRuleError, ConflictError, NotFoundError } from "../../shared/errors/app-error";
import { createPaginatedDto } from "../../shared/utils/pagination";
import { PrismaLedgerRepository } from "./ledgers.repository";
import { LedgerService } from "./ledgers.service";
import type {
  CreateRefundDto,
  PaginatedRefundsDto,
  RefundResponseDto,
  SearchRefundsDto
} from "./refunds.dto";
import { mapRefund } from "./refunds.mapper";
import { PrismaRefundRepository } from "./refunds.repository";
import type { PaymentForRefund, RefundRepository } from "./refunds.repository.interface";
import type { RefundServiceContext } from "./refunds.types";

type RepositoryFactory = (client?: TransactionClient) => RefundRepository;
type TransactionRunner = <TResult>(
  operation: (client: TransactionClient) => Promise<TResult>
) => Promise<TResult>;

export class RefundsService {
  public constructor(
    private readonly repositoryFactory: RepositoryFactory = (client?: TransactionClient) =>
      new PrismaRefundRepository(client),
    private readonly transactionRunner: TransactionRunner = runInTransaction
  ) {}

  public async search(
    context: RefundServiceContext,
    input: SearchRefundsDto
  ): Promise<PaginatedRefundsDto> {
    this.ensureHospitalContext(context);
    const result = await this.repositoryFactory().search({
      hospitalId: context.hospitalId,
      search: input.search,
      paymentId: input.paymentId,
      invoiceId: input.invoiceId,
      status: input.status,
      createdFrom: input.createdFrom ? new Date(input.createdFrom) : undefined,
      createdTo: input.createdTo ? new Date(input.createdTo) : undefined,
      page: input.page,
      size: input.size,
      sortBy: input.sortBy,
      sortDirection: input.sortDirection
    });
    return createPaginatedDto(
      result.content.map(mapRefund),
      input.page,
      input.size,
      result.totalElements
    );
  }

  public searchRefunds(
    context: RefundServiceContext,
    input: SearchRefundsDto
  ): Promise<PaginatedRefundsDto> {
    return this.search(context, input);
  }

  public async get(context: RefundServiceContext, id: string): Promise<RefundResponseDto> {
    this.ensureHospitalContext(context);
    const refund = await this.repositoryFactory().findById(context.hospitalId, id);
    if (!refund) throw new NotFoundError("Refund not found");
    return mapRefund(refund);
  }

  public findRefund(context: RefundServiceContext, id: string): Promise<RefundResponseDto> {
    return this.get(context, id);
  }

  public async create(
    context: RefundServiceContext,
    input: CreateRefundDto
  ): Promise<RefundResponseDto> {
    this.ensureHospitalContext(context);
    this.ensureActorContext(context);
    const payment = await this.requirePayment(context.hospitalId, input.paymentId);
    this.validatePayment(payment, input.expectedPaymentVersion);
    const duplicate = await this.repositoryFactory().countDuplicateRequestedRefund(
      context.hospitalId,
      input.paymentId,
      input.amount,
      input.reason
    );
    if (duplicate > 0) throw new ConflictError("Duplicate refund request is not allowed");

    const refund = await this.transactionRunner(async (client) => {
      const repository = this.repositoryFactory(client);
      const reservedRefunds = await repository.sumReservedRefunds(
        context.hospitalId,
        input.paymentId
      );
      const remainingRefundableAmount = roundMoney(Number(payment.amount) - reservedRefunds);
      if (input.amount > remainingRefundableAmount) {
        throw new ConflictError("Refund amount cannot exceed remaining refundable amount");
      }
      const refundNumber = await repository.generateRefundNumber(context.hospitalId);
      return repository.create({
        hospital: { connect: { id: context.hospitalId } },
        payment: { connect: { id: payment.id } },
        invoice: payment.invoiceId ? { connect: { id: payment.invoiceId } } : undefined,
        refundNumber,
        status: RefundStatus.REQUESTED,
        amount: input.amount,
        reason: input.reason,
        createdBy: context.actorUserId,
        updatedBy: context.actorUserId
      });
    });
    return mapRefund(refund);
  }

  public requestRefund(
    context: RefundServiceContext,
    input: CreateRefundDto
  ): Promise<RefundResponseDto> {
    return this.create(context, input);
  }

  public approveRefund(
    context: RefundServiceContext,
    id: string,
    expectedVersion: number
  ): Promise<RefundResponseDto> {
    return this.updateRefundStatus(context, id, expectedVersion, RefundStatus.APPROVED, {
      approvedBy: context.actorUserId,
      approvedAt: new Date()
    });
  }

  public rejectRefund(
    context: RefundServiceContext,
    id: string,
    expectedVersion: number
  ): Promise<RefundResponseDto> {
    return this.updateRefundStatus(context, id, expectedVersion, RefundStatus.REJECTED);
  }

  public processRefund(
    context: RefundServiceContext,
    id: string,
    expectedVersion: number
  ): Promise<RefundResponseDto> {
    return this.updateRefundStatus(context, id, expectedVersion, RefundStatus.COMPLETED, {
      completedAt: new Date()
    });
  }

  private async updateRefundStatus(
    context: RefundServiceContext,
    id: string,
    expectedVersion: number,
    status: RefundStatus,
    extraData: Prisma.RefundUpdateInput = {}
  ): Promise<RefundResponseDto> {
    this.ensureHospitalContext(context);
    this.ensureActorContext(context);
    const refund = await this.repositoryFactory().findById(context.hospitalId, id);
    if (!refund) throw new NotFoundError("Refund not found");
    if (refund.version !== expectedVersion) throw new ConflictError("Refund version conflict");
    const updated = await this.transactionRunner(async (client) => {
      const repository = this.repositoryFactory(client) as PrismaRefundRepository;
      const transactionClient = client as TransactionClient | undefined;
      const ledger = transactionClient
        ? new LedgerService(() => new PrismaLedgerRepository(transactionClient))
        : undefined;
      const updatedRefund = await repository.update(context.hospitalId, id, {
        status,
        updatedBy: context.actorUserId,
        version: { increment: 1 },
        ...extraData
      });
      if (ledger && status === RefundStatus.COMPLETED) {
        await ledger.recordRefund(context, {
          pfaId: updatedRefund.payment.pfaId,
          paymentId: updatedRefund.paymentId,
          invoiceId: updatedRefund.invoiceId ?? undefined,
          sourceAggregate: "Refund",
          sourceAggregateId: updatedRefund.id,
          amount: Number(updatedRefund.amount)
        });
      }
      return updatedRefund;
    });
    return mapRefund(updated);
  }
  private async requirePayment(hospitalId: string, paymentId: string): Promise<PaymentForRefund> {
    const payment = await this.repositoryFactory().findPaymentForRefund(hospitalId, paymentId);
    if (!payment) throw new NotFoundError("Payment not found");
    return payment;
  }

  private validatePayment(payment: PaymentForRefund, expectedVersion: number): void {
    if (payment.version !== expectedVersion) throw new ConflictError("Payment version conflict");
    if (
      payment.status !== PaymentStatus.COMPLETED &&
      payment.status !== PaymentStatus.PARTIALLY_REFUNDED
    ) {
      throw new ConflictError("Refund can only be requested for completed refundable payments");
    }
    if (payment.pfa.status !== "ACTIVE")
      throw new BusinessRuleError("Active patient financial account is required");
    if (Number(payment.amount) <= 0) throw new ConflictError("Payment has no refundable amount");
  }

  private ensureHospitalContext(context: RefundServiceContext): void {
    if (!context.hospitalId) throw new BusinessRuleError("Hospital context is required");
  }

  private ensureActorContext(context: RefundServiceContext): void {
    if (!context.actorUserId) throw new BusinessRuleError("Actor context is required");
  }
}

function roundMoney(value: number): number {
  return Math.round((value + Number.EPSILON) * 100) / 100;
}

export const refundsService = new RefundsService();
