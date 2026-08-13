import type { Prescription, PrescriptionItem, Prisma } from "@prisma/client";
import type {
  PatientPrescriptionSearchFilters,
  PrescriptionListFilters
} from "./prescriptions.types";

export type PrescriptionWithItems = Prescription & {
  readonly items: readonly PrescriptionItem[];
};

export interface PrescriptionsRepository {
  create(data: Prisma.PrescriptionCreateInput): Promise<PrescriptionWithItems>;
  findById(hospitalId: string, id: string): Promise<PrescriptionWithItems | null>;
  findByPrescriptionNumber(
    hospitalId: string,
    prescriptionNumber: string
  ): Promise<PrescriptionWithItems | null>;
  findByPatient(input: PatientPrescriptionSearchFilters): Promise<{
    readonly content: readonly PrescriptionWithItems[];
    readonly totalElements: number;
  }>;
  list(input: PrescriptionListFilters): Promise<{
    readonly content: readonly PrescriptionWithItems[];
    readonly totalElements: number;
  }>;
  findEditable(hospitalId: string, id: string): Promise<PrescriptionWithItems | null>;
  update(
    hospitalId: string,
    id: string,
    expectedVersion: number,
    data: Prisma.PrescriptionUpdateInput
  ): Promise<PrescriptionWithItems>;
  cancel(
    hospitalId: string,
    id: string,
    expectedVersion: number,
    data: Prisma.PrescriptionUpdateInput
  ): Promise<PrescriptionWithItems>;
  exists(hospitalId: string, id: string): Promise<boolean>;
  existsByPrescriptionNumber(hospitalId: string, prescriptionNumber: string): Promise<boolean>;
  generatePrescriptionNumber(hospitalId: string): Promise<string>;
}
