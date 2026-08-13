import type { DocumentContext } from '../../document-framework';
import type { ClinicalResultTableRow } from '../components/ClinicalResultTable';
import type { LabOrderResponseDto } from '../../laboratory/types';

export interface LabReportDocumentContextData extends Record<string, unknown> {
  readonly laboratoryRows: readonly Record<string, string>[];
  readonly patientRows: readonly Record<string, string>[];
  readonly doctorRows: readonly Record<string, string>[];
  readonly sampleRows: readonly Record<string, string>[];
  readonly reportRows: readonly Record<string, string>[];
  readonly resultRows: readonly ClinicalResultTableRow[];
  readonly interpretation?: string;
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

const personName = (
  person?: { readonly firstName: string; readonly lastName: string } | null
): string | undefined => {
  if (!person) return undefined;
  return [person.firstName, person.lastName].filter(Boolean).join(' ').trim() || undefined;
};

const optionalRow = (label: string, value?: string | null): Record<string, string>[] => {
  if (!value) return [];
  return [{ label, value }];
};

export function buildLabReportDocumentContext(
  labOrder: LabOrderResponseDto
): DocumentContext<LabReportDocumentContextData> {
  const patientName = personName(labOrder.patient) || 'Patient information unavailable';
  const doctorName = personName(labOrder.doctor) || 'Doctor information unavailable';
  const patientNumber = labOrder.patient?.patientId;
  const doctorCode = labOrder.doctor?.doctorCode || undefined;

  return {
    hospital: {
      displayName: 'Hospital Management System',
      businessIdentifier: 'HMS',
    },
    patient: {
      displayName: patientName,
      businessIdentifier: patientNumber,
    },
    doctor: {
      displayName: doctorName,
      businessIdentifier: doctorCode,
    },
    metadata: {
      title: 'Lab Report',
      documentNumber: labOrder.orderNumber,
      issuedAt: labOrder.publishedAt ?? labOrder.completedAt ?? labOrder.updatedAt,
      businessIdentifiers: {
        orderNumber: labOrder.orderNumber,
        ...(patientNumber ? { patientNumber } : {}),
        ...(doctorCode ? { doctorCode } : {}),
      },
    },
    data: {
      laboratoryRows: [
        { label: 'Order Number', value: labOrder.orderNumber },
        { label: 'Priority', value: labOrder.priority },
      ],
      patientRows: [
        ...optionalRow('Patient Number', patientNumber),
        { label: 'Patient Name', value: patientName },
      ],
      doctorRows: [
        ...optionalRow('Doctor Code', doctorCode),
        { label: 'Ordering Doctor', value: doctorName },
      ],
      sampleRows: [
        { label: 'Sample Collected', value: formatDocumentDate(labOrder.sampleCollectedAt) },
        { label: 'Sample Received', value: formatDocumentDate(labOrder.sampleReceivedAt) },
      ],
      reportRows: [
        { label: 'Report Number', value: labOrder.orderNumber },
        {
          label: 'Report Date',
          value: formatDocumentDate(
            labOrder.publishedAt ?? labOrder.completedAt ?? labOrder.updatedAt
          ),
        },
        { label: 'Status', value: labOrder.status },
      ],
      resultRows: labOrder.items.map((item) => ({
        testName: textOrFallback(item.testNameSnapshot),
        status: textOrFallback(item.status),
        notes: item.cancellationReason ?? undefined,
      })),
      interpretation: labOrder.notes ?? undefined,
    },
  };
}
