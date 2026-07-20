import type { PrescriptionStatus } from "./prescriptions.types";

export interface PrescriptionItemDto {
  readonly id?: string;
  readonly prescriptionId?: string;
  readonly lineNumber: number;
  readonly medicineId?: string | null;
  readonly medicineName: string;
  readonly dosage?: string | null;
  readonly frequency?: string | null;
  readonly duration?: string | null;
  readonly quantity?: number | null;
  readonly instructions?: string | null;
  readonly dispensedQuantity?: number;
  readonly createdAt?: string;
  readonly updatedAt?: string;
}

export interface PrescriptionItemResponseDto {
  readonly id: string;
  readonly prescriptionId: string;
  readonly lineNumber: number;
  readonly medicineId: string | null;
  readonly medicineName: string;
  readonly dosage: string | null;
  readonly frequency: string | null;
  readonly duration: string | null;
  readonly quantity: number | null;
  readonly instructions: string | null;
  readonly dispensedQuantity: number;
  readonly createdAt: string;
  readonly updatedAt: string;
}

export interface CreatePrescriptionDto {
  readonly hospitalId: string;
  readonly patientId: string;
  readonly doctorId: string;
  readonly encounterId?: string;
  readonly medicalRecordId?: string;
  readonly status?: Extract<PrescriptionStatus, "DRAFT" | "ACTIVE">;
  readonly notes?: string;
  readonly prescribedAt?: string;
  readonly createdBy: string;
  readonly items: readonly PrescriptionItemDto[];
}

export interface UpdatePrescriptionDto {
  readonly status?: Extract<PrescriptionStatus, "DRAFT" | "ACTIVE">;
  readonly notes?: string;
  readonly prescribedAt?: string;
  readonly items?: readonly PrescriptionItemDto[];
}

export interface CancelPrescriptionDto {
  readonly cancelledBy: string;
  readonly cancellationReason: string;
}

export interface PrescriptionResponseDto {
  readonly id: string;
  readonly hospitalId: string;
  readonly prescriptionNumber: string;
  readonly patientId: string;
  readonly doctorId: string;
  readonly encounterId: string | null;
  readonly medicalRecordId: string | null;
  readonly status: PrescriptionStatus;
  readonly notes: string | null;
  readonly prescribedAt: string;
  readonly createdBy: string;
  readonly createdAt: string;
  readonly updatedAt: string;
  readonly cancelledAt: string | null;
  readonly cancelledBy: string | null;
  readonly cancellationReason: string | null;
  readonly version: number;
  readonly deletedAt: string | null;
  readonly deletedBy: string | null;
  readonly items: readonly PrescriptionItemResponseDto[];
}

export interface PatientPrescriptionListDto {
  readonly content: readonly PrescriptionResponseDto[];
  readonly page: number;
  readonly size: number;
  readonly totalElements: number;
  readonly totalPages: number;
}
