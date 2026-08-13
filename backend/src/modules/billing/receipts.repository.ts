import type { Prisma, PrismaClient } from "@prisma/client";
import { prisma } from "../../database/prisma";
import type { TransactionClient } from "../../database/transaction";
import { NUMBER_SEQUENCE_ENTITIES } from "../../shared/number-generator/number-generator.constants";
import { NumberGeneratorService } from "../../shared/number-generator/number-generator.service";
import { RECEIPT_NUMBER_PREFIX } from "./receipts.constants";
import type {
  PaymentForReceipt,
  ReceiptRepository,
  ReceiptWithPayment
} from "./receipts.repository.interface";
import type { ReceiptSearchFilters } from "./receipts.types";

type TransactionCapableClient = PrismaClient | TransactionClient;

const receiptInclude = {
  payment: {
    select: {
      id: true,
      pfaId: true,
      invoiceId: true,
      paymentNumber: true,
      status: true,
      paymentMethod: true,
      amount: true,
      paymentDate: true
    }
  }
} satisfies Prisma.ReceiptInclude;

export class PrismaReceiptRepository implements ReceiptRepository {
  public constructor(
    private readonly client: TransactionCapableClient = prisma,
    private readonly numberGenerator: Pick<
      NumberGeneratorService,
      "generate"
    > = new NumberGeneratorService()
  ) {}

  public create(data: Prisma.ReceiptCreateInput): Promise<ReceiptWithPayment> {
    return this.client.receipt.create({ data, include: receiptInclude });
  }

  public findById(hospitalId: string, id: string): Promise<ReceiptWithPayment | null> {
    return this.client.receipt.findFirst({ where: { id, hospitalId }, include: receiptInclude });
  }

  public findByReceiptNumber(
    hospitalId: string,
    receiptNumber: string
  ): Promise<ReceiptWithPayment | null> {
    return this.client.receipt.findFirst({
      where: { hospitalId, receiptNumber },
      include: receiptInclude
    });
  }

  public findByPayment(
    hospitalId: string,
    paymentId: string
  ): Promise<readonly ReceiptWithPayment[]> {
    return this.client.receipt.findMany({
      where: { hospitalId, paymentId },
      include: receiptInclude,
      orderBy: { receiptDate: "desc" }
    });
  }

  public findPaymentForReceipt(
    hospitalId: string,
    paymentId: string
  ): Promise<PaymentForReceipt | null> {
    return this.client.payment.findFirst({
      where: { id: paymentId, hospitalId },
      include: { pfa: { select: { id: true, status: true } } }
    });
  }

  public findLatest(hospitalId: string): Promise<ReceiptWithPayment | null> {
    return this.client.receipt.findFirst({
      where: { hospitalId },
      include: receiptInclude,
      orderBy: { receiptDate: "desc" }
    });
  }

  public async exists(hospitalId: string, id: string): Promise<boolean> {
    const count = await this.client.receipt.count({ where: { hospitalId, id } });
    return count > 0;
  }

  public count(where: Prisma.ReceiptWhereInput): Promise<number> {
    return this.client.receipt.count({ where });
  }

  public findReprintHistory(
    hospitalId: string,
    paymentId: string
  ): Promise<readonly ReceiptWithPayment[]> {
    return this.client.receipt.findMany({
      where: { hospitalId, paymentId, isReissue: true },
      include: receiptInclude,
      orderBy: { receiptDate: "desc" }
    });
  }

  public findLatestReceiptForPayment(
    hospitalId: string,
    paymentId: string
  ): Promise<ReceiptWithPayment | null> {
    return this.client.receipt.findFirst({
      where: { hospitalId, paymentId },
      include: receiptInclude,
      orderBy: { createdAt: "desc" }
    });
  }

  public countIssuedReceiptsForPayment(hospitalId: string, paymentId: string): Promise<number> {
    return this.client.receipt.count({ where: { hospitalId, paymentId, status: "ISSUED" } });
  }

  public async search(input: ReceiptSearchFilters): Promise<{
    readonly content: readonly ReceiptWithPayment[];
    readonly totalElements: number;
  }> {
    const where: Prisma.ReceiptWhereInput = {
      hospitalId: input.hospitalId,
      paymentId: input.paymentId,
      invoiceId: input.invoiceId,
      status: input.status,
      issuedAt:
        input.issuedFrom || input.issuedTo
          ? {
              gte: input.issuedFrom,
              lte: input.issuedTo
            }
          : undefined,
      ...(input.search
        ? {
            OR: [
              { receiptNumber: { contains: input.search, mode: "insensitive" } },
              { payment: { paymentNumber: { contains: input.search, mode: "insensitive" } } }
            ]
          }
        : {})
    };
    const skip = input.page * input.size;
    const orderBy: Prisma.ReceiptOrderByWithRelationInput = {
      [input.sortBy ?? "createdAt"]: input.sortDirection ?? "desc"
    };
    const findMany = this.client.receipt.findMany({
      where,
      include: receiptInclude,
      skip,
      take: input.size,
      orderBy
    });
    const count = this.client.receipt.count({ where });
    const [content, totalElements] =
      "$transaction" in this.client
        ? await this.client.$transaction([findMany, count])
        : await Promise.all([findMany, count]);
    return { content, totalElements };
  }

  public generateReceiptNumber(hospitalId: string): Promise<string> {
    const options = isTransactionClient(this.client) ? { client: this.client } : {};
    return this.numberGenerator.generate(
      hospitalId,
      NUMBER_SEQUENCE_ENTITIES.RECEIPT,
      RECEIPT_NUMBER_PREFIX,
      options
    );
  }
}

function isTransactionClient(client: TransactionCapableClient): client is TransactionClient {
  return !("$transaction" in client);
}
