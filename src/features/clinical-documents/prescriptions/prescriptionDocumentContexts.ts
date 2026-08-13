import type { DocumentContext } from '../../document-framework';
import type { PrescriptionDetailDto } from '../../../types/api';

export interface PrescriptionDocumentDisplayContext {
  readonly patientName?: string;
  readonly patientNumber?: string;
  readonly doctorName?: string;
  readonly doctorCode?: string;
}

interface PrescriptionMedicineDocumentRow {
  readonly line: string;
  readonly medicine: string;
  readonly dosage: string;
  readonly frequency: string;
  readonly duration: string;
  readonly quantity: string;
  readonly instructions: string;
}

export interface PrescriptionDocumentContextData extends Record<string, unknown> {
  readonly prescriptionRows: readonly Record<string, string>[];
  readonly patientRows: readonly Record<string, string>[];
  readonly doctorRows: readonly Record<string, string>[];
  readonly visitRows: readonly Record<string, string>[];
  readonly medicines: readonly PrescriptionMedicineDocumentRow[];
  readonly advice?: string;
}

const textOrFallback = (value: string | number | null | undefined): string => {
  if (value === null || value === undefined || value === '') return 'Not Available';
  return String(value);
};

const formatDocumentDate = (value: string | null | undefined): string => {
  if (!value) return 'Not Available';
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return 'Not Available';
  return new Intl.DateTimeFormat('en-IN', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  }).format(date);
};

const optionalRow = (label: string, value?: string | null): Record<string, string>[] => {
  if (!value) return [];
  return [{ label, value }];
};

export function buildPrescriptionDocumentContext(
  prescription: PrescriptionDetailDto,
  display: PrescriptionDocumentDisplayContext = {}
): DocumentContext<PrescriptionDocumentContextData> {
  const patientDisplayName = display.patientName || 'Patient information unavailable';
  const doctorDisplayName = display.doctorName || 'Doctor information unavailable';

  return {
    hospital: {
      displayName: 'Hospital Management System',
      businessIdentifier: 'HMS',
    },
    patient: {
      displayName: patientDisplayName,
      businessIdentifier: display.patientNumber,
    },
    doctor: {
      displayName: doctorDisplayName,
      businessIdentifier: display.doctorCode,
    },
    metadata: {
      title: 'Prescription',
      documentNumber: prescription.prescriptionNumber,
      issuedAt: prescription.prescribedAt,
      businessIdentifiers: {
        prescriptionNumber: prescription.prescriptionNumber,
        ...(display.patientNumber ? { patientNumber: display.patientNumber } : {}),
        ...(display.doctorCode ? { doctorCode: display.doctorCode } : {}),
      },
    },
    data: {
      prescriptionRows: [
        { label: 'Prescription Number', value: prescription.prescriptionNumber },
        { label: 'Status', value: prescription.status },
        { label: 'Generated Date', value: formatDocumentDate(prescription.createdAt) },
      ],
      patientRows: [
        ...optionalRow('Patient Number', display.patientNumber),
        { label: 'Patient Name', value: patientDisplayName },
      ],
      doctorRows: [
        ...optionalRow('Doctor Code', display.doctorCode),
        { label: 'Doctor Name', value: doctorDisplayName },
      ],
      visitRows: [{ label: 'Visit Date', value: formatDocumentDate(prescription.prescribedAt) }],
      medicines: prescription.items.map((item) => ({
        line: String(item.lineNumber),
        medicine: textOrFallback(item.medicineName),
        dosage: textOrFallback(item.dosage),
        frequency: textOrFallback(item.frequency),
        duration: textOrFallback(item.duration),
        quantity: textOrFallback(item.quantity),
        instructions: textOrFallback(item.instructions),
      })),
      advice: prescription.notes || undefined,
    },
  };
}
