import type {
  PatientPrescriptionListDto,
  PrescriptionItemResponseDto,
  PrescriptionResponseDto
} from "./prescriptions.dto";

export interface PublicPrescriptionItemResponse {
  readonly id: string;
  readonly lineNumber: number;
  readonly medicineId: string | null;
  readonly medicineName: string;
  readonly dosage: string | null;
  readonly frequency: string | null;
  readonly duration: string | null;
  readonly quantity: number | null;
  readonly instructions: string | null;
}

export interface PublicPrescriptionResponse {
  readonly id: string;
  readonly prescriptionNumber: string;
  readonly patientId: string;
  readonly doctorId: string;
  readonly encounterId: string | null;
  readonly medicalRecordId: string | null;
  readonly status: string;
  readonly notes: string | null;
  readonly prescribedAt: string;
  readonly createdAt: string;
  readonly updatedAt: string;
  readonly cancelledAt: string | null;
  readonly cancellationReason: string | null;
  readonly version: number;
  readonly items: readonly PublicPrescriptionItemResponse[];
}

export interface PublicPrescriptionListResponse {
  readonly content: readonly PublicPrescriptionResponse[];
  readonly page: number;
  readonly size: number;
  readonly totalElements: number;
  readonly totalPages: number;
}

export class PrescriptionResponseMapper {
  public toDetailResponse(input: PrescriptionResponseDto): PublicPrescriptionResponse {
    return {
      id: input.id,
      prescriptionNumber: input.prescriptionNumber,
      patientId: input.patientId,
      doctorId: input.doctorId,
      encounterId: input.encounterId,
      medicalRecordId: input.medicalRecordId,
      status: input.status,
      notes: input.notes,
      prescribedAt: input.prescribedAt,
      createdAt: input.createdAt,
      updatedAt: input.updatedAt,
      cancelledAt: input.cancelledAt,
      cancellationReason: input.cancellationReason,
      version: input.version,
      items: input.items.map((item) => this.toItemResponse(item))
    };
  }

  public toListResponse(input: PatientPrescriptionListDto): PublicPrescriptionListResponse {
    return {
      content: input.content.map((record) => this.toDetailResponse(record)),
      page: input.page,
      size: input.size,
      totalElements: input.totalElements,
      totalPages: input.totalPages
    };
  }

  private toItemResponse(input: PrescriptionItemResponseDto): PublicPrescriptionItemResponse {
    return {
      id: input.id,
      lineNumber: input.lineNumber,
      medicineId: input.medicineId,
      medicineName: input.medicineName,
      dosage: input.dosage,
      frequency: input.frequency,
      duration: input.duration,
      quantity: input.quantity,
      instructions: input.instructions
    };
  }
}

export const prescriptionResponseMapper = new PrescriptionResponseMapper();
