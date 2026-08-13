import { PaymentStatus, ReceiptStatus } from "@prisma/client";
import { runInTransaction, type TransactionClient } from "../../database/transaction";
import { BusinessRuleError, ConflictError, NotFoundError } from "../../shared/errors/app-error";
import { createPaginatedDto } from "../../shared/utils/pagination";
import { PrismaLedgerRepository } from "./ledgers.repository";
import { LedgerService } from "./ledgers.service";
import type {
  CreateReceiptDto,
  PaginatedReceiptsDto,
  ReceiptResponseDto,
  ReprintReceiptDto,
  SearchReceiptsDto
} from "./receipts.dto";
import { mapReceipt } from "./receipts.mapper";
import { PrismaReceiptRepository } from "./receipts.repository";
import type { PaymentForReceipt, ReceiptRepository } from "./receipts.repository.interface";
import type { ReceiptServiceContext } from "./receipts.types";

type RepositoryFactory = (client?: TransactionClient) => ReceiptRepository;
type TransactionRunner = <TResult>(
  operation: (client: TransactionClient) => Promise<TResult>
) => Promise<TResult>;

export class ReceiptsService {
  public constructor(
    private readonly repositoryFactory: RepositoryFactory = (client?: TransactionClient) =>
      new PrismaReceiptRepository(client),
    private readonly transactionRunner: TransactionRunner = runInTransaction
  ) {}

  public async search(
    context: ReceiptServiceContext,
    input: SearchReceiptsDto
  ): Promise<PaginatedReceiptsDto> {
    this.ensureHospitalContext(context);
    const result = await this.repositoryFactory().search({
      hospitalId: context.hospitalId,
      search: input.search,
      paymentId: input.paymentId,
      invoiceId: input.invoiceId,
      status: input.status,
      issuedFrom: input.issuedFrom ? new Date(input.issuedFrom) : undefined,
      issuedTo: input.issuedTo ? new Date(input.issuedTo) : undefined,
      page: input.page,
      size: input.size,
      sortBy: input.sortBy,
      sortDirection: input.sortDirection
    });
    return createPaginatedDto(
      result.content.map(mapReceipt),
      input.page,
      input.size,
      result.totalElements
    );
  }

  public searchReceipts(
    context: ReceiptServiceContext,
    input: SearchReceiptsDto
  ): Promise<PaginatedReceiptsDto> {
    return this.search(context, input);
  }

  public async get(context: ReceiptServiceContext, id: string): Promise<ReceiptResponseDto> {
    this.ensureHospitalContext(context);
    const receipt = await this.repositoryFactory().findById(context.hospitalId, id);
    if (!receipt) throw new NotFoundError("Receipt not found");
    return mapReceipt(receipt);
  }

  public findReceipt(context: ReceiptServiceContext, id: string): Promise<ReceiptResponseDto> {
    return this.get(context, id);
  }

  public async findReceiptByNumber(
    context: ReceiptServiceContext,
    receiptNumber: string
  ): Promise<ReceiptResponseDto> {
    this.ensureHospitalContext(context);
    const receipt = await (this.repositoryFactory() as PrismaReceiptRepository).findByReceiptNumber(
      context.hospitalId,
      receiptNumber
    );
    if (!receipt) throw new NotFoundError("Receipt not found");
    return mapReceipt(receipt);
  }

  public async create(
    context: ReceiptServiceContext,
    input: CreateReceiptDto
  ): Promise<ReceiptResponseDto> {
    this.ensureHospitalContext(context);
    this.ensureActorContext(context);
    const payment = await this.requirePayment(context.hospitalId, input.paymentId);
    this.validatePaymentForReceipt(payment);
    const existing = await this.repositoryFactory().countIssuedReceiptsForPayment(
      context.hospitalId,
      input.paymentId
    );
    if (existing > 0) throw new ConflictError("Receipt already exists for this payment");

    const receipt = await this.transactionRunner(async (client) => {
      const repository = this.repositoryFactory(client);
      const transactionClient = client as TransactionClient | undefined;
      const ledger = transactionClient
        ? new LedgerService(() => new PrismaLedgerRepository(transactionClient))
        : undefined;
      const receiptNumber = await repository.generateReceiptNumber(context.hospitalId);
      const createdReceipt = await repository.create({
        hospital: { connect: { id: context.hospitalId } },
        payment: { connect: { id: payment.id } },
        invoice: payment.invoiceId ? { connect: { id: payment.invoiceId } } : undefined,
        receiptNumber,
        status: ReceiptStatus.ISSUED,
        receiptAmount: payment.amount,
        issuedBy: context.actorUserId,
        issuedAt: new Date(),
        isReissue: false
      });
      if (ledger) {
        await ledger.recordReceipt(context, {
          pfaId: createdReceipt.payment.pfaId,
          paymentId: createdReceipt.paymentId,
          invoiceId: createdReceipt.invoiceId ?? undefined,
          sourceAggregate: "Receipt",
          sourceAggregateId: createdReceipt.id,
          amount: Number(createdReceipt.receiptAmount)
        });
      }
      return createdReceipt;
    });
    return mapReceipt(receipt);
  }

  public generateReceipt(
    context: ReceiptServiceContext,
    input: CreateReceiptDto
  ): Promise<ReceiptResponseDto> {
    return this.create(context, input);
  }

  public async findByPayment(
    context: ReceiptServiceContext,
    paymentId: string
  ): Promise<readonly ReceiptResponseDto[]> {
    this.ensureHospitalContext(context);
    return (this.repositoryFactory() as PrismaReceiptRepository)
      .findByPayment(context.hospitalId, paymentId)
      .then((records) => records.map(mapReceipt));
  }

  public async getLatestReceipt(context: ReceiptServiceContext): Promise<ReceiptResponseDto> {
    this.ensureHospitalContext(context);
    const receipt = await (this.repositoryFactory() as PrismaReceiptRepository).findLatest(
      context.hospitalId
    );
    if (!receipt) throw new NotFoundError("Receipt not found");
    return mapReceipt(receipt);
  }

  public async reprint(
    context: ReceiptServiceContext,
    id: string,
    input: ReprintReceiptDto
  ): Promise<ReceiptResponseDto> {
    void input;
    this.ensureHospitalContext(context);
    this.ensureActorContext(context);
    const original = await this.repositoryFactory().findById(context.hospitalId, id);
    if (!original) throw new NotFoundError("Receipt not found");

    const receipt = await this.transactionRunner(async (client) => {
      const repository = this.repositoryFactory(client);
      const transactionClient = client as TransactionClient | undefined;
      const ledger = transactionClient
        ? new LedgerService(() => new PrismaLedgerRepository(transactionClient))
        : undefined;
      const receiptNumber = await repository.generateReceiptNumber(context.hospitalId);
      const reissuedReceipt = await repository.create({
        hospital: { connect: { id: context.hospitalId } },
        payment: { connect: { id: original.paymentId } },
        invoice: original.invoiceId ? { connect: { id: original.invoiceId } } : undefined,
        receiptNumber,
        status: ReceiptStatus.REISSUED_COPY,
        receiptAmount: original.receiptAmount,
        issuedBy: context.actorUserId,
        issuedAt: new Date(),
        isReissue: true
      });
      if (ledger) {
        await ledger.recordReceiptReprint(context, {
          pfaId: reissuedReceipt.payment.pfaId,
          paymentId: reissuedReceipt.paymentId,
          invoiceId: reissuedReceipt.invoiceId ?? undefined,
          sourceAggregate: "Receipt",
          sourceAggregateId: reissuedReceipt.id,
          amount: Number(reissuedReceipt.receiptAmount)
        });
      }
      return reissuedReceipt;
    });
    return mapReceipt(receipt);
  }

  public reprintReceipt(
    context: ReceiptServiceContext,
    id: string,
    input: ReprintReceiptDto
  ): Promise<ReceiptResponseDto> {
    return this.reprint(context, id, input);
  }

  private async requirePayment(hospitalId: string, paymentId: string): Promise<PaymentForReceipt> {
    const payment = await this.repositoryFactory().findPaymentForReceipt(hospitalId, paymentId);
    if (!payment) throw new NotFoundError("Payment not found");
    return payment;
  }

  private validatePaymentForReceipt(payment: PaymentForReceipt): void {
    if (payment.status !== PaymentStatus.COMPLETED) {
      throw new ConflictError("Receipt can only be generated for completed payments");
    }
    if (payment.pfa.status !== "ACTIVE") {
      throw new BusinessRuleError("Active patient financial account is required");
    }
    if (
      !payment.invoiceId &&
      Number(payment.availableAllocationAmount) === Number(payment.amount)
    ) {
      throw new BusinessRuleError(
        "Payment must reference invoice or approved advance before receipt generation"
      );
    }
  }

  private ensureHospitalContext(context: ReceiptServiceContext): void {
    if (!context.hospitalId) throw new BusinessRuleError("Hospital context is required");
  }

  private ensureActorContext(context: ReceiptServiceContext): void {
    if (!context.actorUserId) throw new BusinessRuleError("Actor context is required");
  }
}

export const receiptsService = new ReceiptsService();
