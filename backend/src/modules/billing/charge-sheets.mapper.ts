import type { ChargeSheetWithDetails } from "./charge-sheets.repository.interface";
import type { ChargeSheetResponseDto } from "./charge-sheets.dto";

const isoDate = (value: Date): string => value.toISOString();
const optionalIsoDate = (value: Date | null): string | null => (value ? value.toISOString() : null);

export function mapChargeSheet(record: ChargeSheetWithDetails): ChargeSheetResponseDto {
  return {
    id: record.id,
    chargeSheetNumber: record.chargeSheetNumber,
    patientId: record.patientId,
    sourceDepartmentId: record.sourceDepartmentId,
    sourceModule: record.sourceModule,
    sourceReference: record.sourceReference,
    status: record.status,
    totalAmount: record.charges.reduce((sum, item) => sum + Number(item.amount), 0),
    verifiedBy: record.verifiedBy,
    verifiedAt: optionalIsoDate(record.verifiedAt),
    cancellationReason: record.cancellationReason,
    cancelledBy: record.cancelledBy,
    cancelledAt: optionalIsoDate(record.cancelledAt),
    createdAt: isoDate(record.createdAt),
    updatedAt: isoDate(record.updatedAt),
    version: record.version,
    patient: {
      id: record.patient.id,
      patientId: record.patient.patientId,
      firstName: record.patient.firstName,
      lastName: record.patient.lastName,
      phone: record.patient.phone
    },
    items: record.charges.map((item) => ({
      id: item.id,
      chargeNumber: item.chargeNumber,
      serviceVersionId: item.serviceVersionId,
      serviceSnapshot: item.serviceSnapshot,
      quantity: Number(item.quantity),
      amount: Number(item.amount),
      status: item.status,
      postingStatus: item.postingStatus,
      invoiceCoverageStatus: item.invoiceCoverageStatus,
      sourceReference: item.sourceReference,
      createdAt: isoDate(item.createdAt),
      updatedAt: isoDate(item.updatedAt),
      version: item.version
    }))
  };
}
