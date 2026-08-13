import type { Prisma, PrismaClient } from "@prisma/client";
import { prisma } from "../../database/prisma";
import type { TransactionClient } from "../../database/transaction";
import { NUMBER_SEQUENCE_ENTITIES } from "../../shared/number-generator/number-generator.constants";
import { NumberGeneratorService } from "../../shared/number-generator/number-generator.service";
import { PRESCRIPTION_STATUS } from "./prescriptions.constants";
import type {
  PatientPrescriptionSearchFilters,
  PrescriptionListFilters
} from "./prescriptions.types";
import type {
  PrescriptionsRepository,
  PrescriptionWithItems
} from "./prescriptions.repository.interface";

const PRESCRIPTION_PREFIX = "RX";

type TransactionCapableClient = PrismaClient | TransactionClient;

const prescriptionInclude = {
  items: { orderBy: { lineNumber: "asc" } },
  hospital: { select: { id: true, hospitalCode: true, name: true } },
  patient: { select: { id: true, patientId: true, firstName: true, lastName: true } },
  doctor: { select: { id: true, doctorCode: true, firstName: true, lastName: true } },
  medicalRecord: { select: { id: true, recordType: true, recordDate: true, status: true } },
  encounter: { select: { id: true, encounterNumber: true, encounterType: true, status: true } }
} satisfies Prisma.PrescriptionInclude;

export class PrismaPrescriptionsRepository implements PrescriptionsRepository {
  public constructor(
    private readonly client: TransactionCapableClient = prisma,
    private readonly numberGenerator: Pick<
      NumberGeneratorService,
      "generate"
    > = new NumberGeneratorService()
  ) {}

  public create(data: Prisma.PrescriptionCreateInput): Promise<PrescriptionWithItems> {
    return this.client.prescription.create({
      data,
      include: prescriptionInclude
    });
  }

  public findById(hospitalId: string, id: string): Promise<PrescriptionWithItems | null> {
    return this.client.prescription.findFirst({
      where: { id, hospitalId, deletedAt: null },
      include: prescriptionInclude
    });
  }

  public findByPrescriptionNumber(
    hospitalId: string,
    prescriptionNumber: string
  ): Promise<PrescriptionWithItems | null> {
    return this.client.prescription.findFirst({
      where: { hospitalId, prescriptionNumber, deletedAt: null },
      include: prescriptionInclude
    });
  }

  public findByPatient(input: PatientPrescriptionSearchFilters): Promise<{
    readonly content: readonly PrescriptionWithItems[];
    readonly totalElements: number;
  }> {
    return this.search({ ...input, patientId: input.patientId });
  }

  public list(input: PrescriptionListFilters): Promise<{
    readonly content: readonly PrescriptionWithItems[];
    readonly totalElements: number;
  }> {
    return this.search(input);
  }

  public findEditable(hospitalId: string, id: string): Promise<PrescriptionWithItems | null> {
    return this.client.prescription.findFirst({
      where: {
        id,
        hospitalId,
        deletedAt: null,
        status: { in: [PRESCRIPTION_STATUS.DRAFT, PRESCRIPTION_STATUS.ACTIVE] }
      },
      include: prescriptionInclude
    });
  }

  public update(
    hospitalId: string,
    id: string,
    expectedVersion: number,
    data: Prisma.PrescriptionUpdateInput
  ): Promise<PrescriptionWithItems> {
    return this.client.prescription.update({
      where: { id, hospitalId, version: expectedVersion },
      data: {
        ...data,
        version: { increment: 1 }
      },
      include: prescriptionInclude
    });
  }

  public cancel(
    hospitalId: string,
    id: string,
    expectedVersion: number,
    data: Prisma.PrescriptionUpdateInput
  ): Promise<PrescriptionWithItems> {
    return this.client.prescription.update({
      where: { id, hospitalId, version: expectedVersion },
      data: {
        ...data,
        status: PRESCRIPTION_STATUS.CANCELLED
      },
      include: prescriptionInclude
    });
  }

  public async exists(hospitalId: string, id: string): Promise<boolean> {
    const count = await this.client.prescription.count({
      where: { hospitalId, id, deletedAt: null }
    });
    return count > 0;
  }

  public async existsByPrescriptionNumber(
    hospitalId: string,
    prescriptionNumber: string
  ): Promise<boolean> {
    const count = await this.client.prescription.count({
      where: { hospitalId, prescriptionNumber, deletedAt: null }
    });
    return count > 0;
  }

  public generatePrescriptionNumber(hospitalId: string): Promise<string> {
    const options = isTransactionClient(this.client) ? { client: this.client } : {};
    return this.numberGenerator.generate(
      hospitalId,
      NUMBER_SEQUENCE_ENTITIES.PRESCRIPTION,
      PRESCRIPTION_PREFIX,
      options
    );
  }

  private async search(input: PrescriptionListFilters): Promise<{
    readonly content: readonly PrescriptionWithItems[];
    readonly totalElements: number;
  }> {
    const where: Prisma.PrescriptionWhereInput = {
      hospitalId: input.hospitalId,
      patientId: input.patientId,
      doctorId: input.doctorId,
      status: input.status,
      deletedAt: null,
      prescribedAt:
        input.dateFrom || input.dateTo
          ? {
              gte: input.dateFrom,
              lte: input.dateTo
            }
          : undefined
    };

    const skip = input.page * input.size;
    const findMany = this.client.prescription.findMany({
      where,
      skip,
      take: input.size,
      orderBy: { prescribedAt: "desc" },
      include: prescriptionInclude
    });
    const count = this.client.prescription.count({ where });
    const [content, totalElements] =
      "$transaction" in this.client
        ? await this.client.$transaction([findMany, count])
        : await Promise.all([findMany, count]);

    return { content, totalElements };
  }
}

function isTransactionClient(client: TransactionCapableClient): client is TransactionClient {
  return !("$transaction" in client);
}
