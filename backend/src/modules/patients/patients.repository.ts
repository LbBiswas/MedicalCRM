import type { Prisma } from "@prisma/client";
import { prisma } from "../../database/prisma";

const patientInclude = { documents: true } as const;

export class PatientsRepository {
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

    const [content, totalElements] = await prisma.$transaction([
      prisma.patient.findMany({
        where,
        include: patientInclude,
        skip: input.skip,
        take: input.take,
        orderBy: input.orderBy
      }),
      prisma.patient.count({ where })
    ]);
    return { content, totalElements };
  }

  public findById(hospitalId: string, id: string) {
    return prisma.patient.findFirst({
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
    return prisma.patient.findFirst({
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
    return prisma.patientDocument.findFirst({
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

  public findLastPatientId(hospitalId: string) {
    return prisma.patient.findFirst({
      where: { hospitalId },
      orderBy: { createdAt: "desc" },
      select: { patientId: true }
    });
  }

  public createWithDocuments(input: {
    readonly patient: Prisma.PatientCreateInput;
    readonly documents: Prisma.PatientDocumentCreateManyPatientInput[];
  }) {
    return prisma.$transaction(async (tx) => {
      const patient = await tx.patient.create({
        data: {
          ...input.patient,
          documents: {
            createMany: { data: input.documents }
          }
        },
        include: patientInclude
      });
      return patient;
    });
  }

  public updateWithDocuments(input: {
    readonly hospitalId: string;
    readonly id: string;
    readonly patient: Prisma.PatientUpdateInput;
    readonly documents?: Prisma.PatientDocumentCreateManyPatientInput[];
  }) {
    return prisma.$transaction(async (tx: Prisma.TransactionClient) => {
      if (input.documents) {
        await tx.patientDocument.deleteMany({
          where: { hospitalId: input.hospitalId, patientId: input.id }
        });
      }

      return tx.patient.update({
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
    });
  }

  public softDelete(id: string, actorUserId?: string) {
    return prisma.patient.update({
      where: { id },
      data: { deletedAt: new Date(), status: "inactive", updatedBy: actorUserId }
    });
  }
}
