import type {
  LabResultResponseDto,
  LabResultViewModel,
  PatientLabHistoryResponseDto,
  PatientLabHistoryViewModel,
} from '../types';
import { formatPersonName, formatResultSummary, formatLabDateTime } from '../utils';

export const mapLabResultToViewModel = (result: LabResultResponseDto): LabResultViewModel => ({
  ...result,
  resultSummary: formatResultSummary(result.resultText, result.resultJson),
  statusDisplay: result.verifiedAt
    ? { label: 'Verified', variant: 'success' }
    : { label: 'Pending Verification', variant: 'warning' },
});

export const mapPatientLabHistoryToViewModel = (
  history: PatientLabHistoryResponseDto
): PatientLabHistoryViewModel => ({
  ...history,
  doctorName: formatPersonName(history.doctor),
  verifiedAtLabel: formatLabDateTime(history.verifiedAt),
  publishedAtLabel: formatLabDateTime(history.publishedAt),
});
