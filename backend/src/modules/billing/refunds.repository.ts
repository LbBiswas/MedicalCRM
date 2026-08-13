import { RefundStatus, type Prisma, type PrismaClient } from "@prisma/client";
import { prisma } from "../../database/prisma";
import type { TransactionClient } from "../../database/transaction";
import { NUMBER_SEQUENCE_ENTITIES } from "../../shared/number-generator/number-generator.constants";
import { NumberGeneratorService } from "../../shared/number-generator/number-generator.service";
import { REFUND_NUMBER_PREFIX } from "./refunds.constants";
import type {
  PaymentForRefund,
  RefundRepository,
  RefundWithPayment
} from "./refunds.repository.interface";
import type { RefundSearchFilters } from "./refunds.types";

type TransactionCapableClient = PrismaClient | TransactionClient;

const refundInclude = {
  payment: {
    select: {
      id: true,
      pfaId: true,
      invoiceId: true,
      paymentNumber: true,
      status: true,
      paymentMethod: true,
      amount: true,
      availableAllocationAmount: true,
      paymentDate: true,
      version: true,
      pfa: { select: { id: true, status: true } }
    }
  }
} satisfies Prisma.RefundInclude;

export class PrismaRefundRepository implements RefundRepository {
  public constructor(
    private readonly client: TransactionCapableClient = prisma,
    private readonly numberGenerator: Pick<
      NumberGeneratorService,
      "generate"
    > = new NumberGeneratorService()
  ) {}

  public create(data: Prisma.RefundCreateInput): Promise<RefundWithPayment> {
    return this.client.refund.create({ data, include: refundInclude });
  }

  public findById(hospitalId: string, id: string): Promise<RefundWithPayment | null> {
    return this.client.refund.findFirst({ where: { id, hospitalId }, include: refundInclude });
  }

  public findByPayment(
    hospitalId: string,
    paymentId: string
  ): Promise<readonly RefundWithPayment[]> {
    return this.client.refund.findMany({
      where: { hospitalId, paymentId },
      include: refundInclude,
      orderBy: { createdAt: "desc" }
    });
  }

  public findApproved(
    hospitalId: string,
    paymentId?: string
  ): Promise<readonly RefundWithPayment[]> {
    return this.findByStatuses(hospitalId, [RefundStatus.APPROVED], paymentId);
  }

  public findProcessed(
    hospitalId: string,
    paymentId?: string
  ): Promise<readonly RefundWithPayment[]> {
    return this.findByStatuses(hospitalId, [RefundStatus.COMPLETED], paymentId);
  }

  public findPending(
    hospitalId: string,
    paymentId?: string
  ): Promise<readonly RefundWithPayment[]> {
    return this.findByStatuses(
      hospitalId,
      [RefundStatus.REQUESTED, RefundStatus.APPROVED],
      paymentId
    );
  }

  public async exists(hospitalId: string, id: string): Promise<boolean> {
    const count = await this.client.refund.count({ where: { hospitalId, id } });
    return count > 0;
  }

  public count(where: Prisma.RefundWhereInput): Promise<number> {
    return this.client.refund.count({ where });
  }

  public update(
    hospitalId: string,
    id: string,
    data: Prisma.RefundUpdateInput
  ): Promise<RefundWithPayment> {
    return this.client.refund.update({
      where: { id, hospitalId },
      data,
      include: refundInclude
    });
  }

  public findMany(
    where: Prisma.RefundWhereInput,
    args: {
      readonly skip?: number;
      readonly take?: number;
      readonly orderBy?: Prisma.RefundOrderByWithRelationInput;
    } = {}
  ): Promise<readonly RefundWithPayment[]> {
    return this.client.refund.findMany({
      where,
      include: refundInclude,
      skip: args.skip,
      take: args.take,
      orderBy: args.orderBy ?? { createdAt: "desc" }
    });
  }

  public findByStatuses(
    hospitalId: string,
    statuses: readonly RefundStatus[],
    paymentId?: string
  ): Promise<readonly RefundWithPayment[]> {
    return this.client.refund.findMany({
      where: { hospitalId, paymentId, status: { in: [...statuses] } },
      include: refundInclude,
      orderBy: { createdAt: "desc" }
    });
  }

  public findPaymentForRefund(
    hospitalId: string,
    paymentId: string
  ): Promise<PaymentForRefund | null> {
    return this.client.payment.findFirst({
      where: { id: paymentId, hospitalId },
      include: { pfa: { select: { id: true, status: true } } }
    });
  }

  public async sumReservedRefunds(hospitalId: string, paymentId: string): Promise<number> {
    const result = await this.client.refund.aggregate({
      where: {
        hospitalId,
        paymentId,
        status: { in: [RefundStatus.REQUESTED, RefundStatus.APPROVED, RefundStatus.COMPLETED] }
      },
      _sum: { amount: true }
    });
    return Number(result._sum.amount ?? 0);
  }

  public countDuplicateRequestedRefund(
    hospitalId: string,
    paymentId: string,
    amount: number,
    reason: string
  ): Promise<number> {
    return this.client.refund.count({
      where: {
        hospitalId,
        paymentId,
        amount,
        reason,
        status: { in: [RefundStatus.REQUESTED, RefundStatus.APPROVED] }
      }
    });
  }

  public async search(input: RefundSearchFilters): Promise<{
    readonly content: readonly RefundWithPayment[];
    readonly totalElements: number;
  }> {
    const where: Prisma.RefundWhereInput = {
      hospitalId: input.hospitalId,
      paymentId: input.paymentId,
      invoiceId: input.invoiceId,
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
              { refundNumber: { contains: input.search, mode: "insensitive" } },
              { payment: { paymentNumber: { contains: input.search, mode: "insensitive" } } }
            ]
          }
        : {})
    };
    const skip = input.page * input.size;
    const orderBy: Prisma.RefundOrderByWithRelationInput = {
      [input.sortBy ?? "createdAt"]: input.sortDirection ?? "desc"
    };
    const findMany = this.client.refund.findMany({
      where,
      include: refundInclude,
      skip,
      take: input.size,
      orderBy
    });
    const count = this.client.refund.count({ where });
    const [content, totalElements] =
      "$transaction" in this.client
        ? await this.client.$transaction([findMany, count])
        : await Promise.all([findMany, count]);
    return { content, totalElements };
  }

  public generateRefundNumber(hospitalId: string): Promise<string> {
    const options = isTransactionClient(this.client) ? { client: this.client } : {};
    return this.numberGenerator.generate(
      hospitalId,
      NUMBER_SEQUENCE_ENTITIES.REFUND,
      REFUND_NUMBER_PREFIX,
      options
    );
  }
}

function isTransactionClient(client: TransactionCapableClient): client is TransactionClient {
  return !("$transaction" in client);
}
