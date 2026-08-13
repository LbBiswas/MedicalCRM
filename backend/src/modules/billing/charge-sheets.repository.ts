import type { Prisma, PrismaClient } from "@prisma/client";
import { prisma } from "../../database/prisma";
import type { TransactionClient } from "../../database/transaction";
import { NUMBER_SEQUENCE_ENTITIES } from "../../shared/number-generator/number-generator.constants";
import { NumberGeneratorService } from "../../shared/number-generator/number-generator.service";
import {
  CHARGE_SHEET_NUMBER_PREFIX,
  PATIENT_CHARGE_NUMBER_PREFIX
} from "./charge-sheets.constants";
import type {
  ChargeSheetsRepository,
  ChargeSheetWithDetails,
  ServiceVersionWithService
} from "./charge-sheets.repository.interface";
import type { ChargeSheetSearchFilters } from "./charge-sheets.types";

type TransactionCapableClient = PrismaClient | TransactionClient;

const chargeSheetInclude = {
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
  charges: { orderBy: { createdAt: "asc" as const } }
} satisfies Prisma.ChargeSheetInclude;

export class PrismaChargeSheetsRepository implements ChargeSheetsRepository {
  public constructor(
    private readonly client: TransactionCapableClient = prisma,
    private readonly numberGenerator: Pick<
      NumberGeneratorService,
      "generate"
    > = new NumberGeneratorService()
  ) {}

  public create(data: Prisma.ChargeSheetCreateInput): Promise<ChargeSheetWithDetails> {
    return this.client.chargeSheet.create({ data, include: chargeSheetInclude });
  }

  public findById(hospitalId: string, id: string): Promise<ChargeSheetWithDetails | null> {
    return this.client.chargeSheet.findFirst({
      where: { id, hospitalId, deletedAt: null },
      include: chargeSheetInclude
    });
  }

  public async search(input: ChargeSheetSearchFilters): Promise<{
    readonly content: readonly ChargeSheetWithDetails[];
    readonly totalElements: number;
  }> {
    const where: Prisma.ChargeSheetWhereInput = {
      hospitalId: input.hospitalId,
      patientId: input.patientId,
      sourceModule: input.sourceModule,
      status: input.status,
      deletedAt: null,
      ...(input.search
        ? {
            OR: [
              { chargeSheetNumber: { contains: input.search, mode: "insensitive" } },
              { patient: { patientId: { contains: input.search, mode: "insensitive" } } },
              { patient: { firstName: { contains: input.search, mode: "insensitive" } } },
              { patient: { lastName: { contains: input.search, mode: "insensitive" } } }
            ]
          }
        : {})
    };

    const skip = input.page * input.size;
    const orderBy: Prisma.ChargeSheetOrderByWithRelationInput = {
      [input.sortBy ?? "createdAt"]: input.sortDirection ?? "desc"
    };
    const findMany = this.client.chargeSheet.findMany({
      where,
      include: chargeSheetInclude,
      skip,
      take: input.size,
      orderBy
    });
    const count = this.client.chargeSheet.count({ where });
    const [content, totalElements] =
      "$transaction" in this.client
        ? await this.client.$transaction([findMany, count])
        : await Promise.all([findMany, count]);

    return { content, totalElements };
  }

  public updateDraft(
    hospitalId: string,
    id: string,
    expectedVersion: number,
    data: Prisma.ChargeSheetUpdateInput
  ): Promise<ChargeSheetWithDetails> {
    return this.client.chargeSheet.update({
      where: { id, hospitalId, version: expectedVersion },
      data: { ...data, version: { increment: 1 } },
      include: chargeSheetInclude
    });
  }

  public updateStatus(
    hospitalId: string,
    id: string,
    expectedVersion: number,
    data: Prisma.ChargeSheetUpdateInput
  ): Promise<ChargeSheetWithDetails> {
    return this.client.chargeSheet.update({
      where: { id, hospitalId, version: expectedVersion },
      data: { ...data, version: { increment: 1 } },
      include: chargeSheetInclude
    });
  }

  public softDelete(
    hospitalId: string,
    id: string,
    expectedVersion: number,
    data: Prisma.ChargeSheetUpdateInput
  ): Promise<ChargeSheetWithDetails> {
    return this.client.chargeSheet.update({
      where: { id, hospitalId, version: expectedVersion },
      data: { ...data, version: { increment: 1 } },
      include: chargeSheetInclude
    });
  }

  public countInvoiceLines(hospitalId: string, chargeSheetId: string): Promise<number> {
    return this.client.invoiceLine.count({
      where: { charge: { hospitalId, chargeSheetId } }
    });
  }

  public findServiceVersions(
    hospitalId: string,
    ids: readonly string[]
  ): Promise<readonly ServiceVersionWithService[]> {
    return this.client.billingServiceVersion.findMany({
      where: {
        id: { in: [...ids] },
        approvalStatus: "APPROVED",
        service: { hospitalId, deletedAt: null, status: "ACTIVE" }
      },
      include: {
        service: {
          select: { id: true, serviceCode: true, serviceName: true, category: true, status: true }
        },
        tax: { select: { id: true, taxCode: true, taxName: true, rate: true } },
        discountRule: {
          select: {
            id: true,
            ruleCode: true,
            ruleName: true,
            authorizationLevel: true,
            status: true
          }
        }
      }
    });
  }

  public generateChargeSheetNumber(hospitalId: string): Promise<string> {
    const options = isTransactionClient(this.client) ? { client: this.client } : {};
    return this.numberGenerator.generate(
      hospitalId,
      NUMBER_SEQUENCE_ENTITIES.CHARGE_SHEET,
      CHARGE_SHEET_NUMBER_PREFIX,
      options
    );
  }

  public generatePatientChargeNumber(hospitalId: string): Promise<string> {
    const options = isTransactionClient(this.client) ? { client: this.client } : {};
    return this.numberGenerator.generate(
      hospitalId,
      NUMBER_SEQUENCE_ENTITIES.PATIENT_CHARGE,
      PATIENT_CHARGE_NUMBER_PREFIX,
      options
    );
  }
}

function isTransactionClient(client: TransactionCapableClient): client is TransactionClient {
  return !("$transaction" in client);
}
