import type {
  LabDoctorSummaryDto,
  LabPatientSummaryDto,
  PatientLabHistoryDoctorDto,
} from '../types';

export const formatPersonName = (
  person: Pick<
    LabPatientSummaryDto | LabDoctorSummaryDto | PatientLabHistoryDoctorDto,
    'firstName' | 'lastName'
  > | null
): string => {
  if (!person) return '-';
  return [person.firstName, person.lastName].filter(Boolean).join(' ') || '-';
};

export const formatCurrency = (value: number): string =>
  new Intl.NumberFormat(undefined, { currency: 'USD', style: 'currency' }).format(value);

export const formatResultSummary = (
  resultText: string | null,
  resultJson: Record<string, unknown> | null
): string => {
  if (resultText) return resultText;
  if (resultJson) return 'Structured result available';
  return '-';
};
