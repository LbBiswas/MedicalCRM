import { AllocationStatus, InvoiceStatus, PaymentStatus } from "@prisma/client";
import { runInTransaction, type TransactionClient } from "../../database/transaction";
import { BusinessRuleError, ConflictError, NotFoundError } from "../../shared/errors/app-error";
import { PrismaLedgerRepository } from "./ledgers.repository";
import { LedgerService } from "./ledgers.service";
import { ALLOCATION_NUMBER_PAD_LENGTH } from "./payments.constants";
import type { AllocatePaymentDto, PaymentResponseDto } from "./payments.dto";
import { mapPayment } from "./payments.mapper";
import { PrismaPaymentAllocationRepository, PrismaPaymentRepository } from "./payments.repository";
import type { InvoiceForPayment, PaymentWithAllocations } from "./payments.repository.interface";
import type { PaymentServiceContext } from "./payments.types";

interface AllocationRepositoryBundle {
  readonly payments: PrismaPaymentRepository;
  readonly allocations: PrismaPaymentAllocationRepository;
}

type RepositoryFactory = (client?: TransactionClient) => AllocationRepositoryBundle;
type TransactionRunner = <TResult>(
  operation: (client: TransactionClient) => Promise<TResult>
) => Promise<TResult>;

export class AllocationService {
  public constructor(
    private readonly repositoryFactory: RepositoryFactory = (client?: TransactionClient) => ({
      payments: new PrismaPaymentRepository(client),
      allocations: new PrismaPaymentAllocationRepository(client)
    }),
    private readonly transactionRunner: TransactionRunner = runInTransaction
  ) {}

  public async allocatePayment(
    context: PaymentServiceContext,
    paymentId: string,
    input: AllocatePaymentDto
  ): Promise<PaymentResponseDto> {
    this.ensureHospitalContext(context);
    this.ensureActorContext(context);
    const payment = await this.requirePayment(context.hospitalId, paymentId);
    this.validateAvailableAmount(payment, input.amount, input.expectedPaymentVersion);
    const invoice = await this.repositoryFactory().allocations.findInvoice(
      context.hospitalId,
      input.invoiceId
    );
    this.validateInvoiceForAllocation(
      invoice,
      payment.pfaId,
      input.amount,
      input.expectedInvoiceVersion
    );
    await this.ensureNoDuplicateAllocation(context.hospitalId, paymentId, input.invoiceId);

    const updatedPayment = await this.transactionRunner(async (client) => {
      const repositories = this.repositoryFactory(client);
      const transactionClient = client as TransactionClient | undefined;
      const ledger = transactionClient
        ? new LedgerService(() => new PrismaLedgerRepository(transactionClient))
        : undefined;
      const allocationCount = await repositories.allocations.countForPayment(
        context.hospitalId,
        paymentId
      );
      await repositories.payments.updateAvailableAmount(
        context.hospitalId,
        paymentId,
        input.expectedPaymentVersion,
        {
          availableAllocationAmount: roundMoney(
            Number(payment.availableAllocationAmount) - input.amount
          ),
          updatedBy: context.actorUserId
        }
      );
      await repositories.allocations.updateInvoiceBalance(
        context.hospitalId,
        input.invoiceId,
        input.expectedInvoiceVersion,
        nextInvoiceBalance(invoice, input.amount)
      );
      const allocationNumber = buildAllocationNumber(payment.paymentNumber, allocationCount + 1);
      const createdPayment = await repositories.allocations.create({
        hospitalId: context.hospitalId,
        payment: { connect: { id: paymentId } },
        invoice: { connect: { id: input.invoiceId } },
        allocationNumber,
        status: AllocationStatus.APPLIED,
        amount: input.amount,
        reason: input.reason,
        createdBy: context.actorUserId,
        updatedBy: context.actorUserId
      });
      const createdAllocation = createdPayment.allocations.find(
        (allocation) => allocation.allocationNumber === allocationNumber
      );
      if (!createdAllocation) throw new ConflictError("Payment allocation ledger source not found");
      if (ledger) {
        await ledger.recordAllocation(context, {
          pfaId: createdPayment.pfaId,
          paymentId: createdPayment.id,
          invoiceId: createdAllocation.invoiceId,
          sourceAggregate: "PaymentAllocation",
          sourceAggregateId: createdAllocation.id,
          amount: Number(createdAllocation.amount)
        });
      }
      return createdPayment;
    });
    return mapPayment(updatedPayment);
  }

  public async updateAllocation(context: PaymentServiceContext, id: string): Promise<void> {
    this.ensureHospitalContext(context);
    const exists = await this.repositoryFactory().allocations.exists(context.hospitalId, id);
    if (!exists) throw new NotFoundError("Payment allocation not found");
  }

  public async cancelAllocation(context: PaymentServiceContext, id: string): Promise<void> {
    this.ensureHospitalContext(context);
    this.ensureActorContext(context);
    const exists = await this.repositoryFactory().allocations.exists(context.hospitalId, id);
    if (!exists) throw new NotFoundError("Payment allocation not found");
  }

  public async getAllocation(context: PaymentServiceContext, id: string) {
    this.ensureHospitalContext(context);
    const records = await this.repositoryFactory().allocations.search({
      hospitalId: context.hospitalId,
      page: 0,
      size: 1,
      sortBy: "createdAt",
      sortDirection: "desc"
    });
    const allocation = records.content.find((record) => record.id === id);
    if (!allocation) throw new NotFoundError("Payment allocation not found");
    return allocation;
  }

  public searchAllocations(
    context: PaymentServiceContext,
    input: Parameters<PrismaPaymentAllocationRepository["search"]>[0]
  ) {
    this.ensureHospitalContext(context);
    return this.repositoryFactory().allocations.search({
      ...input,
      hospitalId: context.hospitalId
    });
  }

  public validateAvailableAmount(
    payment: PaymentWithAllocations,
    amount: number,
    expectedVersion: number
  ): void {
    if (payment.version !== expectedVersion) throw new ConflictError("Payment version conflict");
    if (payment.status !== PaymentStatus.COMPLETED)
      throw new ConflictError("Only completed payments can be allocated");
    if (amount > Number(payment.availableAllocationAmount)) {
      throw new ConflictError("Allocation amount cannot exceed available payment amount");
    }
  }

  public validateOutstandingAmount(invoice: InvoiceForPayment, amount: number): void {
    if (amount > Number(invoice.outstandingAmount)) {
      throw new ConflictError("Allocation amount cannot exceed invoice outstanding balance");
    }
  }

  private async requirePayment(hospitalId: string, id: string): Promise<PaymentWithAllocations> {
    const payment = await this.repositoryFactory().payments.findById(hospitalId, id);
    if (!payment) throw new NotFoundError("Payment not found");
    return payment;
  }

  private validateInvoiceForAllocation(
    invoice: InvoiceForPayment | null,
    pfaId: string,
    amount: number,
    expectedVersion: number
  ): asserts invoice is InvoiceForPayment {
    if (!invoice) throw new NotFoundError("Invoice not found");
    if (invoice.pfaId !== pfaId) throw new ConflictError("Invoice does not belong to payment PFA");
    if (invoice.version !== expectedVersion) throw new ConflictError("Invoice version conflict");
    if (
      invoice.status !== InvoiceStatus.PENDING &&
      invoice.status !== InvoiceStatus.PARTIALLY_PAID
    ) {
      throw new ConflictError("Invoice is not eligible for payment allocation");
    }
    if (Number(invoice.outstandingAmount) <= 0)
      throw new ConflictError("Invoice has no outstanding balance");
    this.validateOutstandingAmount(invoice, amount);
  }

  private async ensureNoDuplicateAllocation(
    hospitalId: string,
    paymentId: string,
    invoiceId: string
  ): Promise<void> {
    const duplicate = await this.repositoryFactory().allocations.countForPaymentInvoice(
      hospitalId,
      paymentId,
      invoiceId
    );
    if (duplicate > 0) throw new ConflictError("Duplicate payment allocation is not allowed");
  }

  private ensureHospitalContext(context: PaymentServiceContext): void {
    if (!context.hospitalId) throw new BusinessRuleError("Hospital context is required");
  }

  private ensureActorContext(context: PaymentServiceContext): void {
    if (!context.actorUserId) throw new BusinessRuleError("Actor context is required");
  }
}

function nextInvoiceBalance(invoice: InvoiceForPayment, allocationAmount: number) {
  const paidAmount = roundMoney(Number(invoice.paidAmount) + allocationAmount);
  const outstandingAmount = roundMoney(Number(invoice.outstandingAmount) - allocationAmount);
  if (outstandingAmount < 0)
    throw new ConflictError("Invoice outstanding balance cannot become negative");
  return {
    paidAmount,
    outstandingAmount,
    status: outstandingAmount === 0 ? InvoiceStatus.PAID : InvoiceStatus.PARTIALLY_PAID
  };
}

function buildAllocationNumber(paymentNumber: string, sequence: number): string {
  return `${paymentNumber}-A${sequence.toString().padStart(ALLOCATION_NUMBER_PAD_LENGTH, "0")}`;
}

function roundMoney(value: number): number {
  return Math.round((value + Number.EPSILON) * 100) / 100;
}

export const allocationService = new AllocationService();
