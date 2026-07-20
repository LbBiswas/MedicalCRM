import type { PrescriptionItem } from "@prisma/client";
import type {
  PatientPrescriptionListDto,
  PrescriptionItemResponseDto,
  PrescriptionResponseDto
} from "./prescriptions.dto";
import type { PrescriptionWithItems } from "./prescriptions.repository.interface";

function isoDate(value: Date): string {
  return value.toISOString();
}

function decimalToNumber(value: PrescriptionItem["quantity"]): number | null {
  return value === null ? null : Number(value);
}

export function mapPrescriptionItem(item: PrescriptionItem): PrescriptionItemResponseDto {
  return {
    id: item.id,
    prescriptionId: item.prescriptionId,
    lineNumber: item.lineNumber,
    medicineId: item.medicineId,
    medicineName: item.medicineName,
    dosage: item.dosage,
    frequency: item.frequency,
    duration: item.duration,
    quantity: decimalToNumber(item.quantity),
    instructions: item.instructions,
    dispensedQuantity: Number(item.dispensedQuantity),
    createdAt: isoDate(item.createdAt),
    updatedAt: isoDate(item.updatedAt)
  };
}

export function mapPrescription(record: PrescriptionWithItems): PrescriptionResponseDto {
  return {
    id: record.id,
    hospitalId: record.hospitalId,
    prescriptionNumber: record.prescriptionNumber,
    patientId: record.patientId,
    doctorId: record.doctorId,
    encounterId: record.encounterId,
    medicalRecordId: record.medicalRecordId,
    status: record.status,
    notes: record.notes,
    prescribedAt: isoDate(record.prescribedAt),
    createdBy: record.createdBy,
    createdAt: isoDate(record.createdAt),
    updatedAt: isoDate(record.updatedAt),
    cancelledAt: record.cancelledAt ? isoDate(record.cancelledAt) : null,
    cancelledBy: record.cancelledBy,
    cancellationReason: record.cancellationReason,
    version: record.version,
    deletedAt: record.deletedAt ? isoDate(record.deletedAt) : null,
    deletedBy: record.deletedBy,
    items: record.items.map(mapPrescriptionItem)
  };
}

export function mapPrescriptionList(input: {
  readonly content: readonly PrescriptionWithItems[];
  readonly page: number;
  readonly size: number;
  readonly totalElements: number;
}): PatientPrescriptionListDto {
  return {
    content: input.content.map(mapPrescription),
    page: input.page,
    size: input.size,
    totalElements: input.totalElements,
    totalPages: Math.ceil(input.totalElements / input.size)
  };
}
