import { AdjustmentStatus } from "@prisma/client";
import { runInTransaction, type TransactionClient } from "../../database/transaction";
import { BusinessRuleError, ConflictError, NotFoundError } from "../../shared/errors/app-error";
import { createPaginatedDto } from "../../shared/utils/pagination";
import type {
  AdjustmentResponseDto,
  CreateAdjustmentDto,
  PaginatedAdjustmentsDto,
  SearchAdjustmentsDto
} from "./adjustments.dto";
import { mapAdjustment } from "./adjustments.mapper";
import { PrismaAdjustmentRepository } from "./adjustments.repository";
import type {
  AdjustmentRepository,
  TransactionForAdjustment
} from "./adjustments.repository.interface";
import type { AdjustmentServiceContext } from "./adjustments.types";

type RepositoryFactory = (client?: TransactionClient) => AdjustmentRepository;
type TransactionRunner = <TResult>(
  operation: (client: TransactionClient) => Promise<TResult>
) => Promise<TResult>;

export class AdjustmentsService {
  public constructor(
    private readonly repositoryFactory: RepositoryFactory = (client?: TransactionClient) =>
      new PrismaAdjustmentRepository(client),
    private readonly transactionRunner: TransactionRunner = runInTransaction
  ) {}

  public async search(
    context: AdjustmentServiceContext,
    input: SearchAdjustmentsDto
  ): Promise<PaginatedAdjustmentsDto> {
    this.ensureHospitalContext(context);
    const result = await this.repositoryFactory().search({
      hospitalId: context.hospitalId,
      search: input.search,
      originalTransactionId: input.originalTransactionId,
      status: input.status,
      createdFrom: input.createdFrom ? new Date(input.createdFrom) : undefined,
      createdTo: input.createdTo ? new Date(input.createdTo) : undefined,
      page: input.page,
      size: input.size,
      sortBy: input.sortBy,
      sortDirection: input.sortDirection
    });
    return createPaginatedDto(
      result.content.map(mapAdjustment),
      input.page,
      input.size,
      result.totalElements
    );
  }

  public async get(context: AdjustmentServiceContext, id: string): Promise<AdjustmentResponseDto> {
    this.ensureHospitalContext(context);
    const adjustment = await this.repositoryFactory().findById(context.hospitalId, id);
    if (!adjustment) throw new NotFoundError("Adjustment not found");
    return mapAdjustment(adjustment);
  }

  public async create(
    context: AdjustmentServiceContext,
    input: CreateAdjustmentDto
  ): Promise<AdjustmentResponseDto> {
    this.ensureHospitalContext(context);
    this.ensureActorContext(context);
    const transaction = await this.requireTransaction(
      context.hospitalId,
      input.originalTransactionId
    );
    this.validateTransaction(transaction);
    const duplicate = await this.repositoryFactory().countDuplicateRequestedAdjustment(
      context.hospitalId,
      input.originalTransactionId,
      input.amount,
      input.reason
    );
    if (duplicate > 0) throw new ConflictError("Duplicate adjustment request is not allowed");

    const adjustment = await this.transactionRunner(async (client) => {
      const repository = this.repositoryFactory(client);
      const adjustmentNumber = await repository.generateAdjustmentNumber(context.hospitalId);
      return repository.create({
        hospital: { connect: { id: context.hospitalId } },
        originalTransaction: { connect: { id: transaction.id } },
        adjustmentNumber,
        status: AdjustmentStatus.REQUESTED,
        amount: input.amount,
        reason: input.reason,
        createdBy: context.actorUserId,
        updatedBy: context.actorUserId
      });
    });
    return mapAdjustment(adjustment);
  }

  private async requireTransaction(
    hospitalId: string,
    id: string
  ): Promise<TransactionForAdjustment> {
    const transaction = await this.repositoryFactory().findTransactionForAdjustment(hospitalId, id);
    if (!transaction) throw new NotFoundError("Financial transaction not found");
    return transaction;
  }

  private validateTransaction(transaction: TransactionForAdjustment): void {
    if (transaction.pfa.status !== "ACTIVE") {
      throw new BusinessRuleError("Active patient financial account is required");
    }
    if (Number(transaction.amount) <= 0)
      throw new ConflictError("Financial transaction has no adjustable amount");
  }

  private ensureHospitalContext(context: AdjustmentServiceContext): void {
    if (!context.hospitalId) throw new BusinessRuleError("Hospital context is required");
  }

  private ensureActorContext(context: AdjustmentServiceContext): void {
    if (!context.actorUserId) throw new BusinessRuleError("Actor context is required");
  }
}

export const adjustmentsService = new AdjustmentsService();
