import type { Prisma } from "@prisma/client";
import { prisma } from "../../database/prisma";
import type { EncounterSearchFilters, MedicalRecordSearchFilters } from "./medical-records.types";
import type {
  EncounterRepository,
  MedicalRecordsRepository
} from "./medical-records.repository.interface";

export class PrismaEncounterRepository implements EncounterRepository {
  public async search(input: EncounterSearchFilters) {
    const where: Prisma.EncounterWhereInput = {
      hospitalId: input.hospitalId,
      patientId: input.patientId,
      doctorId: input.doctorId,
      appointmentId: input.appointmentId,
      status: input.status
    };
    const [content, totalElements] = await prisma.$transaction([
      prisma.encounter.findMany({
        where,
        skip: input.skip,
        take: input.take,
        orderBy: { startedAt: "desc" }
      }),
      prisma.encounter.count({ where })
    ]);
    return { content, totalElements };
  }

  public findById(hospitalId: string, id: string) {
    return prisma.encounter.findFirst({ where: { id, hospitalId } });
  }

  public findByAppointment(hospitalId: string, appointmentId: string) {
    return prisma.encounter.findFirst({ where: { hospitalId, appointmentId } });
  }

  public create(data: Prisma.EncounterCreateInput) {
    return prisma.encounter.create({ data });
  }

  public update(id: string, data: Prisma.EncounterUpdateInput) {
    return prisma.encounter.update({ where: { id }, data });
  }
}

export class PrismaMedicalRecordsRepository implements MedicalRecordsRepository {
  public async search(input: MedicalRecordSearchFilters) {
    const where: Prisma.MedicalRecordWhereInput = {
      hospitalId: input.hospitalId,
      patientId: input.patientId,
      doctorId: input.doctorId,
      appointmentId: input.appointmentId,
      encounterId: input.encounterId,
      recordType: input.recordType,
      status: input.status,
      recordDate:
        input.dateFrom || input.dateTo
          ? {
              gte: input.dateFrom,
              lte: input.dateTo
            }
          : undefined
    };
    const [content, totalElements] = await prisma.$transaction([
      prisma.medicalRecord.findMany({
        where,
        skip: input.skip,
        take: input.take,
        orderBy: { recordDate: "desc" }
      }),
      prisma.medicalRecord.count({ where })
    ]);
    return { content, totalElements };
  }

  public findById(hospitalId: string, id: string) {
    return prisma.medicalRecord.findFirst({ where: { id, hospitalId } });
  }

  public findAmendments(hospitalId: string, parentRecordId: string) {
    return prisma.medicalRecord.findMany({
      where: { hospitalId, parentRecordId },
      orderBy: { version: "asc" }
    });
  }

  public create(data: Prisma.MedicalRecordCreateInput) {
    return prisma.medicalRecord.create({ data });
  }

  public update(id: string, data: Prisma.MedicalRecordUpdateInput) {
    return prisma.medicalRecord.update({ where: { id }, data });
  }
}
