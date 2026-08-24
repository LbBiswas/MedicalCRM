import type { Encounter, MedicalRecord, Prisma } from "@prisma/client";
import type { EncounterSearchFilters, MedicalRecordSearchFilters } from "./medical-records.types";

export interface EncounterRepository {
  search(input: EncounterSearchFilters): Promise<{
    readonly content: readonly Encounter[];
    readonly totalElements: number;
  }>;
  findById(hospitalId: string, id: string): Promise<Encounter | null>;
  findByAppointment(hospitalId: string, appointmentId: string): Promise<Encounter | null>;
  create(data: Prisma.EncounterCreateInput): Promise<Encounter>;
  update(id: string, data: Prisma.EncounterUpdateInput): Promise<Encounter>;
}

export interface MedicalRecordsRepository {
  search(input: MedicalRecordSearchFilters): Promise<{
    readonly content: readonly MedicalRecord[];
    readonly totalElements: number;
  }>;
  findById(hospitalId: string, id: string): Promise<MedicalRecord | null>;
  findPrimaryByEncounter(hospitalId: string, encounterId: string): Promise<MedicalRecord | null>;
  findAmendments(hospitalId: string, parentRecordId: string): Promise<readonly MedicalRecord[]>;
  create(data: Prisma.MedicalRecordCreateInput): Promise<MedicalRecord>;
  update(id: string, data: Prisma.MedicalRecordUpdateInput): Promise<MedicalRecord>;
}
