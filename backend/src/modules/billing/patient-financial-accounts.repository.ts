import type { Prisma, PrismaClient } from "@prisma/client";
import { prisma } from "../../database/prisma";
import type { TransactionClient } from "../../database/transaction";
import { NUMBER_SEQUENCE_ENTITIES } from "../../shared/number-generator/number-generator.constants";
import { NumberGeneratorService } from "../../shared/number-generator/number-generator.service";
import { PFA_NUMBER_PREFIX, PFA_STATUS } from "./patient-financial-accounts.constants";
import type {
  PatientFinancialAccountsRepository,
  PatientFinancialAccountWithPatient
} from "./patient-financial-accounts.repository.interface";
import type { PatientFinancialAccountSearchFilters } from "./patient-financial-accounts.types";

type TransactionCapableClient = PrismaClient | TransactionClient;

const pfaInclude = {
  patient: {
    select: {
      id: true,
      patientId: true,
      firstName: true,
      lastName: true,
      phone: true,
      dateOfBirth: true,
      genderCode: true,
      status: true
    }
  },
  payments: {
    select: {
      paymentNumber: true,
      status: true,
      amount: true,
      availableAllocationAmount: true,
      settlementStatus: true,
      paymentDate: true,
      allocations: {
        select: {
          amount: true,
          status: true
        }
      },
      refunds: {
        select: {
          amount: true,
          status: true
        }
      }
    },
    orderBy: { paymentDate: "desc" as const }
  }
} satisfies Prisma.PatientFinancialAccountInclude;

export class PrismaPatientFinancialAccountsRepository implements PatientFinancialAccountsRepository {
  public constructor(
    private readonly client: TransactionCapableClient = prisma,
    private readonly numberGenerator: Pick<
      NumberGeneratorService,
      "generate"
    > = new NumberGeneratorService()
  ) {}

  public create(
    data: Prisma.PatientFinancialAccountCreateInput
  ): Promise<PatientFinancialAccountWithPatient> {
    return this.client.patientFinancialAccount.create({
      data,
      include: pfaInclude
    });
  }

  public findById(
    hospitalId: string,
    id: string
  ): Promise<PatientFinancialAccountWithPatient | null> {
    return this.client.patientFinancialAccount.findFirst({
      where: { id, hospitalId, deletedAt: null },
      include: pfaInclude
    });
  }

  public findByPatientId(
    hospitalId: string,
    patientId: string
  ): Promise<PatientFinancialAccountWithPatient | null> {
    return this.client.patientFinancialAccount.findFirst({
      where: { hospitalId, patientId, deletedAt: null },
      include: pfaInclude
    });
  }

  public findActiveByPatientId(
    hospitalId: string,
    patientId: string
  ): Promise<PatientFinancialAccountWithPatient | null> {
    return this.client.patientFinancialAccount.findFirst({
      where: { hospitalId, patientId, status: PFA_STATUS.ACTIVE, deletedAt: null },
      include: pfaInclude
    });
  }

  public findDuplicateActiveByPatientId(
    hospitalId: string,
    patientId: string
  ): Promise<PatientFinancialAccountWithPatient | null> {
    return this.findActiveByPatientId(hospitalId, patientId);
  }

  public findReusableActiveByPatientId(
    hospitalId: string,
    patientId: string
  ): Promise<PatientFinancialAccountWithPatient | null> {
    return this.findActiveByPatientId(hospitalId, patientId);
  }

  public findByHospitalId(
    hospitalId: string
  ): Promise<readonly PatientFinancialAccountWithPatient[]> {
    return this.client.patientFinancialAccount.findMany({
      where: { hospitalId, deletedAt: null },
      include: pfaInclude,
      orderBy: { createdAt: "desc" }
    });
  }

  public async search(input: PatientFinancialAccountSearchFilters): Promise<{
    readonly content: readonly PatientFinancialAccountWithPatient[];
    readonly totalElements: number;
  }> {
    const where: Prisma.PatientFinancialAccountWhereInput = {
      hospitalId: input.hospitalId,
      patientId: input.patientId,
      status: input.status,
      deletedAt: null,
      ...(input.search
        ? {
            OR: [
              { pfaNumber: { contains: input.search, mode: "insensitive" } },
              { patient: { patientId: { contains: input.search, mode: "insensitive" } } },
              { patient: { firstName: { contains: input.search, mode: "insensitive" } } },
              { patient: { lastName: { contains: input.search, mode: "insensitive" } } },
              { patient: { phone: { contains: input.search } } }
            ]
          }
        : {})
    };

    const skip = input.page * input.size;
    const orderBy = toOrderBy(input.sortBy, input.sortDirection);
    const findMany = this.client.patientFinancialAccount.findMany({
      where,
      include: pfaInclude,
      skip,
      take: input.size,
      orderBy
    });
    const count = this.client.patientFinancialAccount.count({ where });
    const [content, totalElements] =
      "$transaction" in this.client
        ? await this.client.$transaction([findMany, count])
        : await Promise.all([findMany, count]);

    return { content, totalElements };
  }

  public updateStatus(
    hospitalId: string,
    id: string,
    expectedVersion: number,
    data: Prisma.PatientFinancialAccountUpdateInput
  ): Promise<PatientFinancialAccountWithPatient> {
    return this.client.patientFinancialAccount.update({
      where: { id, hospitalId, version: expectedVersion },
      data: { ...data, version: { increment: 1 } },
      include: pfaInclude
    });
  }

  public softDelete(
    hospitalId: string,
    id: string,
    expectedVersion: number,
    data: Prisma.PatientFinancialAccountUpdateInput
  ): Promise<PatientFinancialAccountWithPatient> {
    return this.client.patientFinancialAccount.update({
      where: { id, hospitalId, version: expectedVersion },
      data: { ...data, version: { increment: 1 } },
      include: pfaInclude
    });
  }

  public async countFinancialActivity(hospitalId: string, id: string): Promise<number> {
    const [ledgerEntries, transactions, invoices, payments, writeOffs, badDebts, collectionCases] =
      await Promise.all([
        this.client.patientFinancialLedgerEntry.count({ where: { hospitalId, pfaId: id } }),
        this.client.financialTransaction.count({ where: { hospitalId, pfaId: id } }),
        this.client.invoice.count({ where: { hospitalId, pfaId: id, deletedAt: null } }),
        this.client.payment.count({ where: { hospitalId, pfaId: id } }),
        this.client.writeOff.count({ where: { hospitalId, pfaId: id } }),
        this.client.badDebtClassification.count({ where: { hospitalId, pfaId: id } }),
        this.client.collectionCase.count({ where: { hospitalId, pfaId: id } })
      ]);

    return (
      ledgerEntries + transactions + invoices + payments + writeOffs + badDebts + collectionCases
    );
  }

  public generatePfaNumber(hospitalId: string): Promise<string> {
    const options = isTransactionClient(this.client) ? { client: this.client } : {};
    return this.numberGenerator.generate(
      hospitalId,
      NUMBER_SEQUENCE_ENTITIES.PATIENT_FINANCIAL_ACCOUNT,
      PFA_NUMBER_PREFIX,
      options
    );
  }
}

function toOrderBy(
  sortBy: PatientFinancialAccountSearchFilters["sortBy"] = "createdAt",
  sortDirection: PatientFinancialAccountSearchFilters["sortDirection"] = "desc"
): Prisma.PatientFinancialAccountOrderByWithRelationInput {
  return { [sortBy]: sortDirection };
}

function isTransactionClient(client: TransactionCapableClient): client is TransactionClient {
  return !("$transaction" in client);
}
