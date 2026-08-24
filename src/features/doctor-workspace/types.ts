export interface ApiPage<TItem> {
  readonly content: readonly TItem[];
  readonly page?: number;
  readonly pageNumber?: number;
  readonly size?: number;
  readonly pageSize?: number;
  readonly totalElements?: number;
  readonly totalPages?: number;
  readonly first?: boolean;
  readonly last?: boolean;
  readonly hasNext?: boolean;
  readonly hasPrevious?: boolean;
}

export interface DoctorProfileSummary {
  readonly id: string;
  readonly doctorCode?: string | null;
  readonly firstName?: string | null;
  readonly lastName?: string | null;
  readonly fullName?: string | null;
  readonly departmentId?: string | null;
  readonly specializationId?: string | null;
  readonly status?: string | null;
}

export interface DoctorWorkspaceIdentity {
  readonly userId: string;
  readonly hospitalId: string;
  readonly hospitalCode?: string | null;
  readonly doctor: DoctorProfileSummary;
}

export interface DoctorWorkspaceAppointment {
  readonly id: string;
  readonly hospitalId: string;
  readonly appointmentNumber: string;
  readonly visitNumber?: string;
  readonly appointmentDate: string;
  readonly appointmentTime: string;
  readonly durationMinutes?: number | null;
  readonly status: string;
  readonly appointmentStatusCode?: string;
  readonly reason?: string | null;
  readonly chiefComplaint?: string | null;
  readonly notes?: string | null;
  readonly patientDTO?: {
    readonly patientId: string;
    readonly fullName: string;
    readonly firstName?: string;
    readonly lastName?: string;
  };
  readonly doctorDTO?: {
    readonly doctorCode?: string | null;
    readonly fullName: string;
  };
  readonly departmentDTO?: {
    readonly name: string;
  } | null;
  readonly specializationDTO?: {
    readonly speciality: string;
  } | null;
  readonly createdAt?: string;
  readonly updatedAt?: string;
}

export interface DoctorWorkspacePatient {
  readonly id: string;
  readonly hospitalId: string;
  readonly patientId: string;
  readonly patientNumber: string;
  readonly firstName: string;
  readonly lastName: string;
  readonly fullName: string;
  readonly email?: string | null;
  readonly phone?: string | null;
  readonly dateOfBirth?: string | null;
  readonly gender?: string | null;
  readonly status?: string | null;
  readonly createdAt?: string;
  readonly updatedAt?: string;
}

export interface DoctorAppointmentSearchFilters {
  readonly appointmentDate?: string;
  readonly dateFrom?: string;
  readonly dateTo?: string;
  readonly status?: string;
  readonly search?: string;
  readonly page: number;
  readonly size: number;
  readonly sort: readonly string[];
}

export interface DoctorPatientSearchFilters {
  readonly search?: string;
  readonly page: number;
  readonly size: number;
  readonly sort: readonly string[];
}

export interface StartConsultationPayload {
  readonly chiefComplaint?: string;
  readonly recordDate?: string;
}

export interface MedicalRecordSummary {
  readonly id: string;
  readonly hospitalId?: string;
  readonly patientId?: string;
  readonly doctorId?: string;
  readonly appointmentId?: string | null;
  readonly encounterId?: string | null;
  readonly recordType?: string;
  readonly diagnosis?: string | null;
  readonly treatment?: string | null;
  readonly notes?: string | null;
  readonly status?: string | null;
  readonly version?: number;
  readonly recordDate?: string | null;
  readonly lockedAt?: string | null;
  readonly createdAt?: string;
  readonly updatedAt?: string;
}

export interface ConsultationStartResponse {
  readonly encounter: unknown;
  readonly medicalRecord: MedicalRecordSummary;
  readonly created: boolean;
}

export interface ConsultationUpdatePayload {
  readonly diagnosis?: string;
  readonly treatment?: string;
  readonly notes?: string;
  readonly expectedVersion: number;
}

export type PrescriptionStatus = 'DRAFT' | 'ACTIVE' | 'CANCELLED' | string;

export interface PrescriptionItemPayload {
  readonly lineNumber: number;
  readonly medicineId?: string | null;
  readonly medicineName: string;
  readonly dosage?: string | null;
  readonly frequency?: string | null;
  readonly duration?: string | null;
  readonly quantity?: number | null;
  readonly instructions?: string | null;
}

export interface CreateConsultationPrescriptionPayload {
  readonly status?: 'DRAFT' | 'ACTIVE';
  readonly notes?: string;
  readonly prescribedAt?: string;
  readonly items: readonly PrescriptionItemPayload[];
}

export interface PrescriptionItemSummary {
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

export interface PrescriptionSummary {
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
  readonly items: readonly PrescriptionItemSummary[];
}

export interface DoctorLabHistoryItem {
  readonly orderNumber: string;
  readonly orderStatus: string;
  readonly lineNumber: number;
  readonly itemStatus: string;
  readonly orderDate: string;
  readonly testName: string;
  readonly testCode: string;
  readonly category: string;
  readonly resultStatus: 'NOT_ENTERED' | 'ENTERED' | 'VERIFIED' | 'PUBLISHED' | string;
  readonly resultText: string | null;
  readonly resultJson: Record<string, unknown> | null;
  readonly unit: string | null;
  readonly referenceRange: string | null;
  readonly interpretation: string | null;
  readonly abnormalFlag: boolean;
  readonly verifiedAt: string | null;
  readonly publishedAt: string | null;
}

export interface DoctorRadiologyHistoryItem {
  readonly orderNumber: string;
  readonly orderStatus: string;
  readonly lineNumber: number;
  readonly itemStatus: string;
  readonly orderDate: string;
  readonly testName: string;
  readonly testCode: string;
  readonly serviceNumber: string | null;
  readonly serviceName: string | null;
  readonly serviceCategory: string | null;
  readonly category: string;
  readonly resultStatus: 'NOT_ENTERED' | 'ENTERED' | 'APPROVED' | 'PUBLISHED' | string;
  readonly resultText: string | null;
  readonly findings: string | null;
  readonly impression: string | null;
  readonly recommendation: string | null;
  readonly approvedAt: string | null;
  readonly publishedAt: string | null;
}

export interface DoctorClinicalHistory {
  readonly medicalRecords: {
    readonly content: readonly MedicalRecordSummary[];
    readonly page: number;
    readonly size: number;
    readonly totalElements: number;
    readonly totalPages: number;
  };
  readonly prescriptions: {
    readonly content: readonly PrescriptionSummary[];
    readonly page: number;
    readonly size: number;
    readonly totalElements: number;
    readonly totalPages: number;
  };
  readonly laboratory: {
    readonly content: readonly DoctorLabHistoryItem[];
    readonly page: number;
    readonly size: number;
    readonly totalElements: number;
    readonly totalPages: number;
  };
  readonly radiology: {
    readonly content: readonly DoctorRadiologyHistoryItem[];
    readonly page: number;
    readonly size: number;
    readonly totalElements: number;
    readonly totalPages: number;
  };
}
