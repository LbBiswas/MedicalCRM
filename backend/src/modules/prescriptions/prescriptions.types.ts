import type { PRESCRIPTION_STATUS } from "./prescriptions.constants";

export type PrescriptionStatus = (typeof PRESCRIPTION_STATUS)[keyof typeof PRESCRIPTION_STATUS];

export interface PrescriptionListFilters {
  readonly hospitalId: string;
  readonly patientId?: string;
  readonly doctorId?: string;
  readonly status?: PrescriptionStatus;
  readonly dateFrom?: Date;
  readonly dateTo?: Date;
  readonly page: number;
  readonly size: number;
}

export interface PatientPrescriptionSearchFilters extends PrescriptionListFilters {
  readonly patientId: string;
}
