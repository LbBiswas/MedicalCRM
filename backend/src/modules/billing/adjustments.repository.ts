import { AdjustmentStatus, type Prisma, type PrismaClient } from "@prisma/client";
import { prisma } from "../../database/prisma";
import type { TransactionClient } from "../../database/transaction";
import { NUMBER_SEQUENCE_ENTITIES } from "../../shared/number-generator/number-generator.constants";
import { NumberGeneratorService } from "../../shared/number-generator/number-generator.service";
import { ADJUSTMENT_NUMBER_PREFIX } from "./adjustments.constants";
import type {
  AdjustmentRepository,
  AdjustmentWithTransaction,
  TransactionForAdjustment
} from "./adjustments.repository.interface";
import type { AdjustmentSearchFilters } from "./adjustments.types";

type TransactionCapableClient = PrismaClient | TransactionClient;

const adjustmentInclude = {
  originalTransaction: {
    select: {
      id: true,
      pfaId: true,
      transactionNumber: true,
      transactionType: true,
      amount: true,
      transactionDate: true,
      pfa: { select: { id: true, status: true } }
    }
  }
} satisfies Prisma.AdjustmentInclude;

export class PrismaAdjustmentRepository implements AdjustmentRepository {
  public constructor(
    private readonly client: TransactionCapableClient = prisma,
    private readonly numberGenerator: Pick<
      NumberGeneratorService,
      "generate"
    > = new NumberGeneratorService()
  ) {}

  public create(data: Prisma.AdjustmentCreateInput): Promise<AdjustmentWithTransaction> {
    return this.client.adjustment.create({ data, include: adjustmentInclude });
  }

  public findById(hospitalId: string, id: string): Promise<AdjustmentWithTransaction | null> {
    return this.client.adjustment.findFirst({
      where: { id, hospitalId },
      include: adjustmentInclude
    });
  }

  public findTransactionForAdjustment(
    hospitalId: string,
    transactionId: string
  ): Promise<TransactionForAdjustment | null> {
    return this.client.financialTransaction.findFirst({
      where: { id: transactionId, hospitalId },
      include: { pfa: { select: { id: true, status: true } } }
    });
  }

  public countDuplicateRequestedAdjustment(
    hospitalId: string,
    originalTransactionId: string,
    amount: number,
    reason: string
  ): Promise<number> {
    return this.client.adjustment.count({
      where: {
        hospitalId,
        originalTransactionId,
        amount,
        reason,
        status: { in: [AdjustmentStatus.REQUESTED, AdjustmentStatus.APPROVED] }
      }
    });
  }

  public async search(input: AdjustmentSearchFilters): Promise<{
    readonly content: readonly AdjustmentWithTransaction[];
    readonly totalElements: number;
  }> {
    const where: Prisma.AdjustmentWhereInput = {
      hospitalId: input.hospitalId,
      originalTransactionId: input.originalTransactionId,
      status: input.status,
      createdAt:
        input.createdFrom || input.createdTo
          ? {
              gte: input.createdFrom,
              lte: input.createdTo
            }
          : undefined,
      ...(input.search
        ? {
            OR: [
              { adjustmentNumber: { contains: input.search, mode: "insensitive" } },
              {
                originalTransaction: {
                  transactionNumber: { contains: input.search, mode: "insensitive" }
                }
              }
            ]
          }
        : {})
    };
    const skip = input.page * input.size;
    const orderBy: Prisma.AdjustmentOrderByWithRelationInput = {
      [input.sortBy ?? "createdAt"]: input.sortDirection ?? "desc"
    };
    const findMany = this.client.adjustment.findMany({
      where,
      include: adjustmentInclude,
      skip,
      take: input.size,
      orderBy
    });
    const count = this.client.adjustment.count({ where });
    const [content, totalElements] =
      "$transaction" in this.client
        ? await this.client.$transaction([findMany, count])
        : await Promise.all([findMany, count]);
    return { content, totalElements };
  }

  public generateAdjustmentNumber(hospitalId: string): Promise<string> {
    const options = isTransactionClient(this.client) ? { client: this.client } : {};
    return this.numberGenerator.generate(
      hospitalId,
      NUMBER_SEQUENCE_ENTITIES.ADJUSTMENT,
      ADJUSTMENT_NUMBER_PREFIX,
      options
    );
  }
}

function isTransactionClient(client: TransactionCapableClient): client is TransactionClient {
  return !("$transaction" in client);
}
