import type { Prisma, PrismaClient } from "@prisma/client";
import { prisma } from "../../database/prisma";
import type { TransactionClient } from "../../database/transaction";

const patientInclude = { documents: true } as const;

type TransactionCapableClient = PrismaClient | TransactionClient;

function patientSequence(patientId: string | null | undefined, patientIdPrefix: string): number {
  if (!patientId?.toUpperCase().startsWith(patientIdPrefix.toUpperCase())) return 0;
  const sequence = Number.parseInt(patientId.slice(patientIdPrefix.length), 10);
  return Number.isFinite(sequence) ? sequence : 0;
}

export class PatientsRepository {
  public constructor(private readonly client: TransactionCapableClient = prisma) {}

  public async search(input: {
    readonly hospitalId: string;
    readonly search?: string;
    readonly genderCode?: string;
    readonly status?: string;
    readonly skip: number;
    readonly take: number;
    readonly orderBy: Prisma.PatientOrderByWithRelationInput;
  }) {
    const where: Prisma.PatientWhereInput = {
      hospitalId: input.hospitalId,
      deletedAt: null,
      genderCode: input.genderCode,
      status: input.status,
      ...(input.search
        ? {
            OR: [
              { patientId: { contains: input.search, mode: "insensitive" } },
              { firstName: { contains: input.search, mode: "insensitive" } },
              { lastName: { contains: input.search, mode: "insensitive" } },
              { phone: { contains: input.search } },
              { email: { contains: input.search, mode: "insensitive" } },
              {
                documents: {
                  some: { documentNumber: { contains: input.search.toUpperCase() } }
                }
              }
            ]
          }
        : {})
    };

    const findMany = this.client.patient.findMany({
      where,
      include: patientInclude,
      skip: input.skip,
      take: input.take,
      orderBy: input.orderBy
    });
    const count = this.client.patient.count({ where });
    const [content, totalElements] =
      "$transaction" in this.client
        ? await this.client.$transaction([findMany, count])
        : await Promise.all([findMany, count]);
    return { content, totalElements };
  }

  public findById(hospitalId: string, id: string) {
    return this.client.patient.findFirst({
      where: { id, hospitalId, deletedAt: null },
      include: patientInclude
    });
  }

  public findDuplicateCandidate(input: {
    readonly hospitalId: string;
    readonly firstName: string;
    readonly lastName: string;
    readonly phone: string;
    readonly dateOfBirth: Date;
    readonly excludeId?: string;
  }) {
    return this.client.patient.findFirst({
      where: {
        hospitalId: input.hospitalId,
        deletedAt: null,
        firstName: { equals: input.firstName, mode: "insensitive" },
        lastName: { equals: input.lastName, mode: "insensitive" },
        phone: input.phone,
        dateOfBirth: input.dateOfBirth,
        id: input.excludeId ? { not: input.excludeId } : undefined
      },
      select: { id: true, patientId: true }
    });
  }

  public findDocumentConflict(input: {
    readonly hospitalId: string;
    readonly documents: readonly {
      readonly documentTypeCode: string;
      readonly documentNumber: string;
    }[];
    readonly excludePatientId?: string;
  }) {
    return this.client.patientDocument.findFirst({
      where: {
        hospitalId: input.hospitalId,
        patientId: input.excludePatientId ? { not: input.excludePatientId } : undefined,
        OR: input.documents.map((document) => ({
          documentTypeCode: document.documentTypeCode,
          documentNumber: document.documentNumber
        }))
      },
      select: {
        id: true,
        documentTypeCode: true,
        documentNumber: true
      }
    });
  }

  public async findLastPatientId(hospitalId: string, patientIdPrefix?: string) {
    if (patientIdPrefix) {
      const patients = await this.client.patient.findMany({
        where: {
          hospitalId,
          patientId: { startsWith: patientIdPrefix, mode: "insensitive" }
        },
        select: { patientId: true }
      });

      return patients.reduce<{ patientId: string } | null>((highest, patient) => {
        const currentSequence = patientSequence(patient.patientId, patientIdPrefix);
        const highestSequence = patientSequence(highest?.patientId, patientIdPrefix);
        return currentSequence > highestSequence ? patient : highest;
      }, null);
    }

    return this.client.patient.findFirst({
      where: { hospitalId },
      orderBy: { patientId: "desc" },
      select: { patientId: true }
    });
  }

  public createWithDocuments(input: {
    readonly patient: Prisma.PatientCreateInput;
    readonly documents: Prisma.PatientDocumentCreateManyPatientInput[];
  }) {
    const createPatient = (client: TransactionCapableClient) =>
      client.patient.create({
        data: {
          ...input.patient,
          documents: {
            createMany: { data: input.documents }
          }
        },
        include: patientInclude
      });

    return "$transaction" in this.client
      ? this.client.$transaction(async (tx) => createPatient(tx))
      : createPatient(this.client);
  }

  public updateWithDocuments(input: {
    readonly hospitalId: string;
    readonly id: string;
    readonly patient: Prisma.PatientUpdateInput;
    readonly documents?: Prisma.PatientDocumentCreateManyPatientInput[];
  }) {
    const updatePatient = async (client: TransactionCapableClient) => {
      if (input.documents) {
        await client.patientDocument.deleteMany({
          where: { hospitalId: input.hospitalId, patientId: input.id }
        });
      }

      return client.patient.update({
        where: { id: input.id },
        data: {
          ...input.patient,
          ...(input.documents
            ? {
                documents: {
                  createMany: { data: input.documents }
                }
              }
            : {})
        },
        include: patientInclude
      });
    };

    return "$transaction" in this.client
      ? this.client.$transaction(async (tx) => updatePatient(tx))
      : updatePatient(this.client);
  }

  public softDelete(id: string, actorUserId?: string) {
    return this.client.patient.update({
      where: { id },
      data: { deletedAt: new Date(), status: "inactive", updatedBy: actorUserId }
    });
  }
}
