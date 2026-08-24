import type { Prisma, PrismaClient } from "@prisma/client";
import { prisma } from "../../database/prisma";
import type { TransactionClient } from "../../database/transaction";
import type { EncounterSearchFilters, MedicalRecordSearchFilters } from "./medical-records.types";
import type {
  EncounterRepository,
  MedicalRecordsRepository
} from "./medical-records.repository.interface";

type TransactionCapableClient = PrismaClient | TransactionClient;

export class PrismaEncounterRepository implements EncounterRepository {
  public constructor(private readonly client: TransactionCapableClient = prisma) {}

  public async search(input: EncounterSearchFilters) {
    const where: Prisma.EncounterWhereInput = {
      hospitalId: input.hospitalId,
      patientId: input.patientId,
      doctorId: input.doctorId,
      appointmentId: input.appointmentId,
      status: input.status
    };
    const findMany = this.client.encounter.findMany({
      where,
      skip: input.skip,
      take: input.take,
      orderBy: { startedAt: "desc" }
    });
    const count = this.client.encounter.count({ where });
    const [content, totalElements] =
      "$transaction" in this.client
        ? await this.client.$transaction([findMany, count])
        : await Promise.all([findMany, count]);
    return { content, totalElements };
  }

  public findById(hospitalId: string, id: string) {
    return this.client.encounter.findFirst({ where: { id, hospitalId } });
  }

  public findByAppointment(hospitalId: string, appointmentId: string) {
    return this.client.encounter.findFirst({ where: { hospitalId, appointmentId } });
  }

  public create(data: Prisma.EncounterCreateInput) {
    return this.client.encounter.create({ data });
  }

  public update(id: string, data: Prisma.EncounterUpdateInput) {
    return this.client.encounter.update({ where: { id }, data });
  }
}

export class PrismaMedicalRecordsRepository implements MedicalRecordsRepository {
  public constructor(private readonly client: TransactionCapableClient = prisma) {}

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
    const findMany = this.client.medicalRecord.findMany({
      where,
      skip: input.skip,
      take: input.take,
      orderBy: { recordDate: "desc" }
    });
    const count = this.client.medicalRecord.count({ where });
    const [content, totalElements] =
      "$transaction" in this.client
        ? await this.client.$transaction([findMany, count])
        : await Promise.all([findMany, count]);
    return { content, totalElements };
  }

  public findById(hospitalId: string, id: string) {
    return this.client.medicalRecord.findFirst({ where: { id, hospitalId } });
  }

  public findPrimaryByEncounter(hospitalId: string, encounterId: string) {
    return this.client.medicalRecord.findFirst({
      where: { hospitalId, encounterId, parentRecordId: null },
      orderBy: { createdAt: "asc" }
    });
  }

  public findAmendments(hospitalId: string, parentRecordId: string) {
    return this.client.medicalRecord.findMany({
      where: { hospitalId, parentRecordId },
      orderBy: { version: "asc" }
    });
  }

  public create(data: Prisma.MedicalRecordCreateInput) {
    return this.client.medicalRecord.create({ data });
  }

  public update(id: string, data: Prisma.MedicalRecordUpdateInput) {
    return this.client.medicalRecord.update({ where: { id }, data });
  }
}
