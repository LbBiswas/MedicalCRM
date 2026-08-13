import type { Prisma, PrismaClient } from "@prisma/client";
import { prisma } from "../../database/prisma";
import type { TransactionClient } from "../../database/transaction";
import { NUMBER_SEQUENCE_ENTITIES } from "../../shared/number-generator/number-generator.constants";
import { NumberGeneratorService } from "../../shared/number-generator/number-generator.service";
import { PAYMENT_NUMBER_PREFIX } from "./payments.constants";
import type {
  InvoiceForPayment,
  PaymentAllocationCreateData,
  PaymentAllocationRecord,
  PaymentAllocationSearchFilters,
  PaymentAllocationRepository,
  PaymentFindManyOptions,
  PaymentRepository,
  PaymentWithAllocations
} from "./payments.repository.interface";
import type { PaymentSearchFilters } from "./payments.types";

type TransactionCapableClient = PrismaClient | TransactionClient;

const paymentInclude = {
  allocations: { orderBy: { allocationDate: "asc" as const } }
} satisfies Prisma.PaymentInclude;

const allocationInclude = {
  payment: { select: { id: true, paymentNumber: true, pfaId: true, status: true, amount: true } },
  invoice: { select: { id: true, invoiceNumber: true, status: true, outstandingAmount: true } }
} satisfies Prisma.PaymentAllocationInclude;

const invoiceForPaymentSelect = {
  id: true,
  hospitalId: true,
  pfaId: true,
  patientId: true,
  status: true,
  netPayableAmount: true,
  paidAmount: true,
  outstandingAmount: true,
  version: true,
  deletedAt: true
} satisfies Prisma.InvoiceSelect;

export class PrismaPaymentRepository implements PaymentRepository {
  public constructor(
    private readonly client: TransactionCapableClient = prisma,
    private readonly numberGenerator: Pick<
      NumberGeneratorService,
      "generate"
    > = new NumberGeneratorService()
  ) {}

  public create(data: Prisma.PaymentCreateInput): Promise<PaymentWithAllocations> {
    return this.client.payment.create({ data, include: paymentInclude });
  }

  public findById(hospitalId: string, id: string): Promise<PaymentWithAllocations | null> {
    return this.client.payment.findFirst({ where: { id, hospitalId }, include: paymentInclude });
  }

  public findByHospital(hospitalId: string): Promise<readonly PaymentWithAllocations[]> {
    return this.client.payment.findMany({
      where: { hospitalId },
      include: paymentInclude,
      orderBy: { createdAt: "desc" }
    });
  }

  public findByExternalReference(
    hospitalId: string,
    externalReference: string
  ): Promise<PaymentWithAllocations | null> {
    return this.client.payment.findFirst({
      where: { hospitalId, externalReference },
      include: paymentInclude
    });
  }

  public findByPfa(hospitalId: string, pfaId: string): Promise<readonly PaymentWithAllocations[]> {
    return this.client.payment.findMany({
      where: { hospitalId, pfaId },
      include: paymentInclude,
      orderBy: { paymentDate: "desc" }
    });
  }

  public findByInvoice(
    hospitalId: string,
    invoiceId: string
  ): Promise<readonly PaymentWithAllocations[]> {
    return this.client.payment.findMany({
      where: { hospitalId, invoiceId },
      include: paymentInclude,
      orderBy: { paymentDate: "desc" }
    });
  }

  public findCompleted(
    hospitalId: string,
    pfaId?: string
  ): Promise<readonly PaymentWithAllocations[]> {
    return this.client.payment.findMany({
      where: { hospitalId, pfaId, status: "COMPLETED" },
      include: paymentInclude,
      orderBy: { paymentDate: "desc" }
    });
  }

  public findPending(
    hospitalId: string,
    pfaId?: string
  ): Promise<readonly PaymentWithAllocations[]> {
    return this.client.payment.findMany({
      where: { hospitalId, pfaId, status: "PENDING" },
      include: paymentInclude,
      orderBy: { paymentDate: "desc" }
    });
  }

  public findMany(
    where: Prisma.PaymentWhereInput,
    args: PaymentFindManyOptions = {}
  ): Promise<readonly PaymentWithAllocations[]> {
    return this.client.payment.findMany({
      where,
      include: paymentInclude,
      skip: args.skip,
      take: args.take,
      orderBy: args.orderBy ?? { createdAt: "desc" }
    });
  }

  public async exists(hospitalId: string, id: string): Promise<boolean> {
    const count = await this.client.payment.count({ where: { hospitalId, id } });
    return count > 0;
  }

  public count(where: Prisma.PaymentWhereInput): Promise<number> {
    return this.client.payment.count({ where });
  }

  public async search(input: PaymentSearchFilters): Promise<{
    readonly content: readonly PaymentWithAllocations[];
    readonly totalElements: number;
  }> {
    const where: Prisma.PaymentWhereInput = {
      hospitalId: input.hospitalId,
      pfaId: input.pfaId,
      invoiceId: input.invoiceId,
      status: input.status,
      paymentMethod: input.paymentMethod,
      paymentDate:
        input.dateFrom || input.dateTo
          ? {
              gte: input.dateFrom,
              lte: input.dateTo
            }
          : undefined,
      ...(input.search ? { paymentNumber: { contains: input.search, mode: "insensitive" } } : {})
    };
    const skip = input.page * input.size;
    const orderBy: Prisma.PaymentOrderByWithRelationInput = {
      [input.sortBy ?? "createdAt"]: input.sortDirection ?? "desc"
    };
    const findMany = this.client.payment.findMany({
      where,
      include: paymentInclude,
      skip,
      take: input.size,
      orderBy
    });
    const count = this.client.payment.count({ where });
    const [content, totalElements] =
      "$transaction" in this.client
        ? await this.client.$transaction([findMany, count])
        : await Promise.all([findMany, count]);
    return { content, totalElements };
  }

  public updateAvailableAmount(
    hospitalId: string,
    id: string,
    expectedVersion: number,
    data: Prisma.PaymentUpdateInput
  ): Promise<PaymentWithAllocations> {
    return this.client.payment.update({
      where: { id, hospitalId, version: expectedVersion },
      data: { ...data, version: { increment: 1 } },
      include: paymentInclude
    });
  }

  public generatePaymentNumber(hospitalId: string): Promise<string> {
    const options = isTransactionClient(this.client) ? { client: this.client } : {};
    return this.numberGenerator.generate(
      hospitalId,
      NUMBER_SEQUENCE_ENTITIES.PAYMENT,
      PAYMENT_NUMBER_PREFIX,
      options
    );
  }
}

export class PrismaPaymentAllocationRepository implements PaymentAllocationRepository {
  public constructor(private readonly client: TransactionCapableClient = prisma) {}

  public create(data: PaymentAllocationCreateData): Promise<PaymentWithAllocations> {
    const { hospitalId, ...createData } = data;
    return this.client.paymentAllocation
      .create({
        data: { ...createData, hospital: { connect: { id: hospitalId } } },
        select: { payment: { include: paymentInclude } }
      })
      .then((record) => record.payment);
  }

  public findByPayment(
    hospitalId: string,
    paymentId: string
  ): Promise<readonly PaymentAllocationRecord[]> {
    return this.client.paymentAllocation.findMany({
      where: { hospitalId, paymentId },
      include: allocationInclude,
      orderBy: { allocationDate: "desc" }
    });
  }

  public findByInvoice(
    hospitalId: string,
    invoiceId: string
  ): Promise<readonly PaymentAllocationRecord[]> {
    return this.client.paymentAllocation.findMany({
      where: { hospitalId, invoiceId },
      include: allocationInclude,
      orderBy: { allocationDate: "desc" }
    });
  }

  public findAllocated(
    hospitalId: string,
    paymentId?: string
  ): Promise<readonly PaymentAllocationRecord[]> {
    return this.client.paymentAllocation.findMany({
      where: { hospitalId, paymentId, status: "APPLIED" },
      include: allocationInclude,
      orderBy: { allocationDate: "desc" }
    });
  }

  public findPending(
    hospitalId: string,
    paymentId?: string
  ): Promise<readonly PaymentAllocationRecord[]> {
    return this.client.paymentAllocation.findMany({
      where: { hospitalId, paymentId, status: { not: "APPLIED" } },
      include: allocationInclude,
      orderBy: { allocationDate: "desc" }
    });
  }

  public async exists(hospitalId: string, id: string): Promise<boolean> {
    const count = await this.client.paymentAllocation.count({ where: { hospitalId, id } });
    return count > 0;
  }

  public count(where: Prisma.PaymentAllocationWhereInput): Promise<number> {
    return this.client.paymentAllocation.count({ where });
  }

  public async search(input: PaymentAllocationSearchFilters): Promise<{
    readonly content: readonly PaymentAllocationRecord[];
    readonly totalElements: number;
  }> {
    const where: Prisma.PaymentAllocationWhereInput = {
      hospitalId: input.hospitalId,
      paymentId: input.paymentId,
      invoiceId: input.invoiceId,
      status: input.status,
      allocationDate:
        input.dateFrom || input.dateTo
          ? {
              gte: input.dateFrom,
              lte: input.dateTo
            }
          : undefined
    };
    const skip = input.page * input.size;
    const orderBy: Prisma.PaymentAllocationOrderByWithRelationInput = {
      [input.sortBy ?? "createdAt"]: input.sortDirection ?? "desc"
    };
    const findMany = this.client.paymentAllocation.findMany({
      where,
      include: allocationInclude,
      skip,
      take: input.size,
      orderBy
    });
    const count = this.client.paymentAllocation.count({ where });
    const [content, totalElements] =
      "$transaction" in this.client
        ? await this.client.$transaction([findMany, count])
        : await Promise.all([findMany, count]);
    return { content, totalElements };
  }

  public update(
    hospitalId: string,
    id: string,
    data: Prisma.PaymentAllocationUpdateInput
  ): Promise<PaymentAllocationRecord> {
    return this.client.paymentAllocation.update({
      where: { id, hospitalId },
      data,
      include: allocationInclude
    });
  }

  public countForPaymentInvoice(
    hospitalId: string,
    paymentId: string,
    invoiceId: string
  ): Promise<number> {
    return this.client.paymentAllocation.count({ where: { hospitalId, paymentId, invoiceId } });
  }

  public countForPayment(hospitalId: string, paymentId: string): Promise<number> {
    return this.client.paymentAllocation.count({ where: { hospitalId, paymentId } });
  }

  public findInvoice(hospitalId: string, invoiceId: string): Promise<InvoiceForPayment | null> {
    return this.client.invoice.findFirst({
      where: { id: invoiceId, hospitalId, deletedAt: null },
      select: invoiceForPaymentSelect
    });
  }

  public updateInvoiceBalance(
    hospitalId: string,
    invoiceId: string,
    expectedVersion: number,
    data: Prisma.InvoiceUpdateInput
  ): Promise<InvoiceForPayment> {
    return this.client.invoice.update({
      where: { id: invoiceId, hospitalId, version: expectedVersion },
      data: { ...data, version: { increment: 1 } },
      select: invoiceForPaymentSelect
    });
  }
}

function isTransactionClient(client: TransactionCapableClient): client is TransactionClient {
  return !("$transaction" in client);
}
