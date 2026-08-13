import type { Prisma } from "@prisma/client";
import { ChargeSheetStatus, InvoiceStatus, PatientChargeStatus } from "@prisma/client";
import { runInTransaction, type TransactionClient } from "../../database/transaction";
import { BusinessRuleError, ConflictError, NotFoundError } from "../../shared/errors/app-error";
import { createPaginatedDto } from "../../shared/utils/pagination";
import type { PatientFinancialAccountsRepository } from "./patient-financial-accounts.repository.interface";
import { PrismaPatientFinancialAccountsRepository } from "./patient-financial-accounts.repository";
import type {
  CreateInvoiceFromChargeSheetDto,
  InvoiceActionDto,
  InvoiceResponseDto,
  PaginatedInvoicesDto,
  SearchInvoicesDto
} from "./invoices.dto";
import { mapInvoice } from "./invoices.mapper";
import { PrismaInvoiceLineRepository, PrismaInvoiceRepository } from "./invoices.repository";
import type {
  ChargeSheetForInvoice,
  InvoiceLineRepository,
  InvoiceRepository,
  InvoiceWithDetails
} from "./invoices.repository.interface";
import type { InvoiceServiceContext } from "./invoices.types";

interface RepositoryBundle {
  readonly invoices: InvoiceRepository;
  readonly lines: InvoiceLineRepository;
}

type RepositoryFactory = (client?: TransactionClient) => RepositoryBundle;
type TransactionRunner = <TResult>(
  operation: (client: TransactionClient) => Promise<TResult>
) => Promise<TResult>;

export class InvoicesService {
  public constructor(
    private readonly repositoryFactory: RepositoryFactory = (client?: TransactionClient) => ({
      invoices: new PrismaInvoiceRepository(client),
      lines: new PrismaInvoiceLineRepository(client)
    }),
    private readonly pfas: Pick<
      PatientFinancialAccountsRepository,
      "findByPatientId"
    > = new PrismaPatientFinancialAccountsRepository(),
    private readonly transactionRunner: TransactionRunner = runInTransaction
  ) {}

  public async search(
    context: InvoiceServiceContext,
    input: SearchInvoicesDto
  ): Promise<PaginatedInvoicesDto> {
    this.ensureHospitalContext(context);
    const result = await this.repositoryFactory().invoices.search({
      hospitalId: context.hospitalId,
      search: input.search,
      patientId: input.patientId,
      pfaId: input.pfaId,
      status: input.status,
      dateFrom: input.dateFrom ? new Date(input.dateFrom) : undefined,
      dateTo: input.dateTo ? new Date(input.dateTo) : undefined,
      page: input.page,
      size: input.size,
      sortBy: input.sortBy,
      sortDirection: input.sortDirection
    });
    return createPaginatedDto(
      result.content.map(mapInvoice),
      input.page,
      input.size,
      result.totalElements
    );
  }

  public async get(context: InvoiceServiceContext, id: string): Promise<InvoiceResponseDto> {
    this.ensureHospitalContext(context);
    const invoice = await this.repositoryFactory().invoices.findByIdentifier(
      context.hospitalId,
      id
    );
    if (!invoice) throw new NotFoundError("Invoice not found");
    return mapInvoice(invoice);
  }

  public async createFromChargeSheet(
    context: InvoiceServiceContext,
    input: CreateInvoiceFromChargeSheetDto
  ): Promise<InvoiceResponseDto> {
    this.ensureHospitalContext(context);
    this.ensureActorContext(context);
    const chargeSheet = await this.requirePostedChargeSheet(
      context.hospitalId,
      input.chargeSheetId
    );
    const pfa = await this.pfas.findByPatientId(context.hospitalId, chargeSheet.patientId);
    if (!pfa || pfa.status !== "ACTIVE") {
      throw new BusinessRuleError("Active patient financial account is required");
    }
    await this.ensureNoDuplicateInvoice(context.hospitalId, chargeSheet);

    const invoice = await this.transactionRunner(async (client) => {
      const repositories = this.repositoryFactory(client);
      const invoiceNumber = await repositories.invoices.generateInvoiceNumber(context.hospitalId);
      const lines = buildInvoiceLines(chargeSheet);
      const totals = calculateTotals(lines);
      return repositories.invoices.create({
        hospital: { connect: { id: context.hospitalId } },
        pfa: { connect: { id: pfa.id } },
        patient: { connect: { id: chargeSheet.patientId } },
        invoiceNumber,
        status: InvoiceStatus.PENDING,
        invoiceDate: new Date(),
        grossAmount: totals.grossAmount,
        discountAmount: 0,
        taxAmount: 0,
        netPayableAmount: totals.netPayableAmount,
        outstandingAmount: totals.netPayableAmount,
        finalizedBy: context.actorUserId,
        finalizedAt: new Date(),
        createdBy: context.actorUserId,
        updatedBy: context.actorUserId,
        lines: { create: lines }
      });
    });

    return mapInvoice(invoice);
  }

  public async cancel(
    context: InvoiceServiceContext,
    id: string,
    input: InvoiceActionDto
  ): Promise<InvoiceResponseDto> {
    this.ensureHospitalContext(context);
    this.ensureActorContext(context);
    if (!input.reason) throw new BusinessRuleError("Cancellation reason is required");
    const invoice = await this.requireInvoice(context.hospitalId, id);
    this.ensureExpectedVersion(invoice, input.expectedVersion);
    if (invoice.status !== InvoiceStatus.DRAFT && invoice.status !== InvoiceStatus.PENDING) {
      throw new ConflictError("Only draft or pending invoices can be cancelled");
    }
    const activity = await this.repositoryFactory().invoices.countFinancialActivity(
      context.hospitalId,
      invoice.id
    );
    if (activity > 0)
      throw new ConflictError("Invoice with financial activity cannot be cancelled");

    try {
      const cancelled = await this.repositoryFactory().invoices.updateStatus(
        context.hospitalId,
        invoice.id,
        input.expectedVersion,
        {
          status: InvoiceStatus.CANCELLED,
          cancellationReason: input.reason,
          cancelledBy: context.actorUserId,
          cancelledAt: new Date(),
          updatedBy: context.actorUserId
        }
      );
      return mapInvoice(cancelled);
    } catch (error) {
      if (isPrismaRecordNotFoundError(error)) throw new ConflictError("Invoice version conflict");
      throw error;
    }
  }

  public voidInvoice(
    context: InvoiceServiceContext,
    id: string,
    input: InvoiceActionDto
  ): Promise<InvoiceResponseDto> {
    void context;
    void id;
    void input;
    return Promise.reject(
      new BusinessRuleError(
        "Invoice void workflow is not supported by the approved invoice lifecycle"
      )
    );
  }

  private async requirePostedChargeSheet(
    hospitalId: string,
    chargeSheetId: string
  ): Promise<ChargeSheetForInvoice> {
    const chargeSheet = await this.repositoryFactory().invoices.findChargeSheetForInvoice(
      hospitalId,
      chargeSheetId
    );
    if (!chargeSheet) throw new NotFoundError("Charge sheet not found");
    if (chargeSheet.status !== ChargeSheetStatus.POSTED) {
      throw new ConflictError("Invoice can only be generated from a posted charge sheet");
    }
    if (chargeSheet.charges.length === 0)
      throw new BusinessRuleError("Posted charge sheet has no charges");
    const invalidCharge = chargeSheet.charges.find(
      (charge) =>
        charge.status !== PatientChargeStatus.POSTED ||
        charge.deletedAt !== null ||
        charge.invoiceCoverageStatus === "FULLY_INVOICED"
    );
    if (invalidCharge) throw new ConflictError("Charge sheet contains non-invoiceable charges");
    return chargeSheet;
  }

  private async ensureNoDuplicateInvoice(
    hospitalId: string,
    chargeSheet: ChargeSheetForInvoice
  ): Promise<void> {
    const activeInvoices =
      await this.repositoryFactory().invoices.countActiveInvoicesForChargeSheet(
        hospitalId,
        chargeSheet.id
      );
    if (activeInvoices > 0) throw new ConflictError("Charge sheet already has an active invoice");
    const invoicedCharges = await this.repositoryFactory().lines.countByChargeIds(
      hospitalId,
      chargeSheet.charges.map((charge) => charge.id)
    );
    if (invoicedCharges > 0) throw new ConflictError("One or more charges are already invoiced");
  }

  private async requireInvoice(hospitalId: string, id: string): Promise<InvoiceWithDetails> {
    const invoice = await this.repositoryFactory().invoices.findByIdentifier(hospitalId, id);
    if (!invoice) throw new NotFoundError("Invoice not found");
    return invoice;
  }

  private ensureExpectedVersion(invoice: InvoiceWithDetails, expectedVersion: number): void {
    if (invoice.version !== expectedVersion) throw new ConflictError("Invoice version conflict");
  }

  private ensureHospitalContext(context: InvoiceServiceContext): void {
    if (!context.hospitalId) throw new BusinessRuleError("Hospital context is required");
  }

  private ensureActorContext(context: InvoiceServiceContext): void {
    if (!context.actorUserId) throw new BusinessRuleError("Actor context is required");
  }
}

function buildInvoiceLines(
  chargeSheet: ChargeSheetForInvoice
): Prisma.InvoiceLineCreateWithoutInvoiceInput[] {
  return chargeSheet.charges.map((charge, index) => ({
    charge: { connect: { id: charge.id } },
    lineNumber: index + 1,
    serviceSnapshot: toInputJson(charge.serviceSnapshot),
    quantity: charge.quantity,
    lineAmount: charge.amount,
    discountAmount: 0,
    taxAmount: 0
  }));
}

function toInputJson(value: Prisma.JsonValue): Prisma.InputJsonValue {
  if (value === null) throw new BusinessRuleError("Charge service snapshot is required");
  return value;
}

function calculateTotals(lines: readonly Prisma.InvoiceLineCreateWithoutInvoiceInput[]): {
  readonly grossAmount: number;
  readonly netPayableAmount: number;
} {
  const grossAmount = lines.reduce((sum, line) => sum + Number(line.lineAmount), 0);
  return {
    grossAmount,
    netPayableAmount: grossAmount
  };
}

function isPrismaRecordNotFoundError(error: unknown): boolean {
  return (
    typeof error === "object" &&
    error !== null &&
    "code" in error &&
    (error as { readonly code?: string }).code === "P2025"
  );
}

export const invoicesService = new InvoicesService();
