import { InvoiceStatus, PaymentStatus } from "@prisma/client";
import { runInTransaction, type TransactionClient } from "../../database/transaction";
import { BusinessRuleError, ConflictError, NotFoundError } from "../../shared/errors/app-error";
import { createPaginatedDto } from "../../shared/utils/pagination";
import type { PatientFinancialAccountsRepository } from "./patient-financial-accounts.repository.interface";
import { PrismaPatientFinancialAccountsRepository } from "./patient-financial-accounts.repository";
import { ALLOCATION_NUMBER_PAD_LENGTH } from "./payments.constants";
import type {
  AllocatePaymentDto,
  CreatePaymentDto,
  PaginatedPaymentsDto,
  PaymentResponseDto,
  SearchPaymentsDto
} from "./payments.dto";
import { mapPayment } from "./payments.mapper";
import { PrismaLedgerRepository } from "./ledgers.repository";
import { LedgerService } from "./ledgers.service";
import { PrismaPaymentAllocationRepository, PrismaPaymentRepository } from "./payments.repository";
import type {
  InvoiceForPayment,
  PaymentAllocationRepository,
  PaymentRepository,
  PaymentWithAllocations
} from "./payments.repository.interface";
import type { PaymentServiceContext } from "./payments.types";

interface RepositoryBundle {
  readonly payments: PaymentRepository;
  readonly allocations: PaymentAllocationRepository;
}

type RepositoryFactory = (client?: TransactionClient) => RepositoryBundle;
type TransactionRunner = <TResult>(
  operation: (client: TransactionClient) => Promise<TResult>
) => Promise<TResult>;

export class PaymentsService {
  public constructor(
    private readonly repositoryFactory: RepositoryFactory = (client?: TransactionClient) => ({
      payments: new PrismaPaymentRepository(client),
      allocations: new PrismaPaymentAllocationRepository(client)
    }),
    private readonly pfas: Pick<
      PatientFinancialAccountsRepository,
      "findById"
    > = new PrismaPatientFinancialAccountsRepository(),
    private readonly transactionRunner: TransactionRunner = runInTransaction
  ) {}

  public async search(
    context: PaymentServiceContext,
    input: SearchPaymentsDto
  ): Promise<PaginatedPaymentsDto> {
    this.ensureHospitalContext(context);
    const result = await this.repositoryFactory().payments.search({
      hospitalId: context.hospitalId,
      search: input.search,
      pfaId: input.pfaId,
      invoiceId: input.invoiceId,
      status: input.status,
      paymentMethod: input.paymentMethod,
      dateFrom: input.dateFrom ? new Date(input.dateFrom) : undefined,
      dateTo: input.dateTo ? new Date(input.dateTo) : undefined,
      page: input.page,
      size: input.size,
      sortBy: input.sortBy,
      sortDirection: input.sortDirection
    });
    return createPaginatedDto(
      result.content.map(mapPayment),
      input.page,
      input.size,
      result.totalElements
    );
  }

  public searchPayments(
    context: PaymentServiceContext,
    input: SearchPaymentsDto
  ): Promise<PaginatedPaymentsDto> {
    return this.search(context, input);
  }

  public async get(context: PaymentServiceContext, id: string): Promise<PaymentResponseDto> {
    this.ensureHospitalContext(context);
    const payment = await this.repositoryFactory().payments.findById(context.hospitalId, id);
    if (!payment) throw new NotFoundError("Payment not found");
    return mapPayment(payment);
  }

  public getPayment(context: PaymentServiceContext, id: string): Promise<PaymentResponseDto> {
    return this.get(context, id);
  }

  public loadPayment(hospitalId: string, id: string): Promise<PaymentWithAllocations> {
    return this.requirePayment(hospitalId, id);
  }

  public async create(
    context: PaymentServiceContext,
    input: CreatePaymentDto
  ): Promise<PaymentResponseDto> {
    this.ensureHospitalContext(context);
    this.ensureActorContext(context);
    const pfa = await this.pfas.findById(context.hospitalId, input.pfaId);
    if (!pfa || pfa.status !== "ACTIVE")
      throw new BusinessRuleError("Active patient financial account is required");
    if (input.invoiceId) {
      const invoice = await this.repositoryFactory().allocations.findInvoice(
        context.hospitalId,
        input.invoiceId
      );
      this.validateInvoiceForPayment(invoice, input.pfaId);
      if (input.amount > Number(invoice.outstandingAmount)) {
        throw new ConflictError("Payment amount cannot exceed invoice outstanding balance");
      }
    }

    const payment = await this.transactionRunner(async (client) => {
      const repositories = this.repositoryFactory(client);
      const transactionClient = client as TransactionClient | undefined;
      const ledger = transactionClient
        ? new LedgerService(() => new PrismaLedgerRepository(transactionClient))
        : undefined;
      const paymentNumber = await repositories.payments.generatePaymentNumber(context.hospitalId);
      const createdPayment = await repositories.payments.create({
        hospital: { connect: { id: context.hospitalId } },
        pfa: { connect: { id: input.pfaId } },
        invoice: input.invoiceId ? { connect: { id: input.invoiceId } } : undefined,
        currency: input.currencyId ? { connect: { id: input.currencyId } } : undefined,
        paymentNumber,
        status: PaymentStatus.COMPLETED,
        paymentMethod: input.paymentMethod,
        amount: input.amount,
        currencyCode: input.currencyCode ?? "INR",
        availableAllocationAmount: input.amount,
        externalReference: input.externalReference,
        paymentDate: input.paymentDate ? new Date(input.paymentDate) : new Date(),
        completedBy: context.actorUserId,
        completedAt: new Date(),
        createdBy: context.actorUserId,
        updatedBy: context.actorUserId
      });
      if (ledger) {
        await ledger.recordPayment(context, {
          pfaId: createdPayment.pfaId,
          paymentId: createdPayment.id,
          invoiceId: createdPayment.invoiceId ?? undefined,
          sourceAggregate: "Payment",
          sourceAggregateId: createdPayment.id,
          amount: Number(createdPayment.amount)
        });
      }
      return createdPayment;
    });
    return mapPayment(payment);
  }

  public createPayment(
    context: PaymentServiceContext,
    input: CreatePaymentDto
  ): Promise<PaymentResponseDto> {
    return this.create(context, input);
  }

  public async allocate(
    context: PaymentServiceContext,
    paymentId: string,
    input: AllocatePaymentDto
  ): Promise<PaymentResponseDto> {
    this.ensureHospitalContext(context);
    this.ensureActorContext(context);
    const payment = await this.requirePayment(context.hospitalId, paymentId);
    this.ensurePaymentVersion(payment, input.expectedPaymentVersion);
    if (payment.status !== PaymentStatus.COMPLETED)
      throw new ConflictError("Only completed payments can be allocated");
    if (input.amount > Number(payment.availableAllocationAmount)) {
      throw new ConflictError("Allocation amount cannot exceed available payment amount");
    }
    const invoice = await this.repositoryFactory().allocations.findInvoice(
      context.hospitalId,
      input.invoiceId
    );
    this.validateInvoiceForPayment(invoice, payment.pfaId);
    if (invoice.version !== input.expectedInvoiceVersion)
      throw new ConflictError("Invoice version conflict");
    if (input.amount > Number(invoice.outstandingAmount)) {
      throw new ConflictError("Allocation amount cannot exceed invoice outstanding balance");
    }
    const duplicate = await this.repositoryFactory().allocations.countForPaymentInvoice(
      context.hospitalId,
      paymentId,
      input.invoiceId
    );
    if (duplicate > 0) throw new ConflictError("Duplicate payment allocation is not allowed");

    try {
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
            availableAllocationAmount: Number(payment.availableAllocationAmount) - input.amount,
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
        const updatedPayment = await repositories.allocations.create({
          hospitalId: context.hospitalId,
          payment: { connect: { id: paymentId } },
          invoice: { connect: { id: input.invoiceId } },
          allocationNumber,
          amount: input.amount,
          reason: input.reason,
          createdBy: context.actorUserId
        });
        const createdAllocation = updatedPayment.allocations.find(
          (allocation) => allocation.allocationNumber === allocationNumber
        );
        if (!createdAllocation)
          throw new ConflictError("Payment allocation ledger source not found");
        if (ledger) {
          await ledger.recordAllocation(context, {
            pfaId: updatedPayment.pfaId,
            paymentId: updatedPayment.id,
            invoiceId: createdAllocation.invoiceId,
            sourceAggregate: "PaymentAllocation",
            sourceAggregateId: createdAllocation.id,
            amount: Number(createdAllocation.amount)
          });
        }
        return updatedPayment;
      });
      return mapPayment(updatedPayment);
    } catch (error) {
      if (isPrismaRecordNotFoundError(error))
        throw new ConflictError("Payment or invoice version conflict");
      throw error;
    }
  }

  public allocatePayment(
    context: PaymentServiceContext,
    paymentId: string,
    input: AllocatePaymentDto
  ): Promise<PaymentResponseDto> {
    return this.allocate(context, paymentId, input);
  }

  public completePayment(
    context: PaymentServiceContext,
    id: string,
    expectedVersion: number
  ): Promise<PaymentResponseDto> {
    return this.updatePaymentStatus(context, id, expectedVersion, PaymentStatus.COMPLETED);
  }

  public markCompleted(
    context: PaymentServiceContext,
    id: string,
    expectedVersion: number
  ): Promise<PaymentResponseDto> {
    return this.completePayment(context, id, expectedVersion);
  }

  public markFailed(
    context: PaymentServiceContext,
    id: string,
    expectedVersion: number
  ): Promise<PaymentResponseDto> {
    return this.updatePaymentStatus(context, id, expectedVersion, PaymentStatus.FAILED);
  }

  public markVoided(
    context: PaymentServiceContext,
    id: string,
    expectedVersion: number
  ): Promise<PaymentResponseDto> {
    return this.updatePaymentStatus(context, id, expectedVersion, PaymentStatus.VOID);
  }

  public cancelPayment(
    context: PaymentServiceContext,
    id: string,
    expectedVersion: number
  ): Promise<PaymentResponseDto> {
    return this.markVoided(context, id, expectedVersion);
  }

  private async updatePaymentStatus(
    context: PaymentServiceContext,
    id: string,
    expectedVersion: number,
    status: PaymentStatus
  ): Promise<PaymentResponseDto> {
    this.ensureHospitalContext(context);
    this.ensureActorContext(context);
    const payment = await this.requirePayment(context.hospitalId, id);
    this.ensurePaymentVersion(payment, expectedVersion);
    const updated = await this.transactionRunner(async (client) =>
      this.repositoryFactory(client).payments.updateAvailableAmount(
        context.hospitalId,
        id,
        expectedVersion,
        {
          status,
          updatedBy: context.actorUserId
        }
      )
    );
    return mapPayment(updated);
  }

  private async requirePayment(hospitalId: string, id: string): Promise<PaymentWithAllocations> {
    const payment = await this.repositoryFactory().payments.findById(hospitalId, id);
    if (!payment) throw new NotFoundError("Payment not found");
    return payment;
  }

  private validateInvoiceForPayment(
    invoice: InvoiceForPayment | null,
    pfaId: string
  ): asserts invoice is InvoiceForPayment {
    if (!invoice) throw new NotFoundError("Invoice not found");
    if (invoice.pfaId !== pfaId) throw new ConflictError("Invoice does not belong to payment PFA");
    if (
      invoice.status !== InvoiceStatus.PENDING &&
      invoice.status !== InvoiceStatus.PARTIALLY_PAID
    ) {
      throw new ConflictError("Invoice is not eligible for payment allocation");
    }
    if (Number(invoice.outstandingAmount) <= 0)
      throw new ConflictError("Invoice has no outstanding balance");
  }

  private ensurePaymentVersion(payment: PaymentWithAllocations, expectedVersion: number): void {
    if (payment.version !== expectedVersion) throw new ConflictError("Payment version conflict");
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

function isPrismaRecordNotFoundError(error: unknown): boolean {
  return (
    typeof error === "object" &&
    error !== null &&
    "code" in error &&
    (error as { readonly code?: string }).code === "P2025"
  );
}

export const paymentsService = new PaymentsService();
