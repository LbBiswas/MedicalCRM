import type {
  RadiologyOrderStatus,
  RadiologyPriority,
  RadiologyTestCategory
} from "./radiology.types";

export interface CreateRadiologyTestDto {
  readonly testCode: string;
  readonly name: string;
  readonly categoryCode: RadiologyTestCategory;
  readonly modality?: string;
  readonly bodyPart?: string;
  readonly description?: string;
  readonly price: number;
  readonly durationMinutes?: number;
  readonly preparation?: string;
  readonly departmentId?: string;
  readonly active?: boolean;
}

export interface UpdateRadiologyTestDto {
  readonly testCode?: string;
  readonly name?: string;
  readonly categoryCode?: RadiologyTestCategory;
  readonly modality?: string | null;
  readonly bodyPart?: string | null;
  readonly description?: string | null;
  readonly price?: number;
  readonly durationMinutes?: number | null;
  readonly preparation?: string | null;
  readonly departmentId?: string | null;
  readonly active?: boolean;
  readonly expectedVersion: number;
}

export interface SearchRadiologyTestsDto {
  readonly search?: string;
  readonly categoryCode?: RadiologyTestCategory;
  readonly departmentId?: string;
  readonly active?: boolean;
  readonly page: number;
  readonly size: number;
  readonly sortBy?: "createdAt" | "updatedAt" | "name" | "testCode";
  readonly sortDirection?: "asc" | "desc";
}

export interface RadiologyOrderItemInputDto {
  readonly radiologyServiceId: string;
  readonly lineNumber: number;
}

export interface CreateRadiologyOrderDto {
  readonly patientId: string;
  readonly doctorId?: string;
  readonly departmentId?: string;
  readonly appointmentId?: string;
  readonly encounterId?: string;
  readonly pfaId?: string;
  readonly sourceType?: string;
  readonly sourceReference?: string;
  readonly priority?: RadiologyPriority;
  readonly scheduledAt?: string;
  readonly notes?: string;
  readonly items: readonly RadiologyOrderItemInputDto[];
}

export interface SearchRadiologyOrdersDto {
  readonly search?: string;
  readonly patientId?: string;
  readonly doctorId?: string;
  readonly departmentId?: string;
  readonly status?: RadiologyOrderStatus;
  readonly priority?: RadiologyPriority;
  readonly dateFrom?: Date;
  readonly dateTo?: Date;
  readonly page: number;
  readonly size: number;
  readonly sortBy?: "createdAt" | "updatedAt" | "orderDate" | "scheduledAt";
  readonly sortDirection?: "asc" | "desc";
}

export interface UpdateRadiologyOrderStatusDto {
  readonly status: RadiologyOrderStatus;
  readonly expectedVersion: number;
  readonly reason?: string;
}

export interface CancelRadiologyOrderDto {
  readonly cancellationReason: string;
  readonly expectedVersion: number;
}

export interface EnterRadiologyResultDto {
  readonly resultText?: string;
  readonly resultJson?: Record<string, unknown>;
  readonly findings?: string;
  readonly impression?: string;
  readonly recommendation?: string;
}

export interface UpdateRadiologyResultDto extends EnterRadiologyResultDto {
  readonly expectedVersion: number;
}

export interface ApproveRadiologyResultDto {
  readonly approvalNotes?: string;
  readonly expectedVersion: number;
}

export interface PatientRadiologyHistoryQueryDto {
  readonly dateFrom?: Date;
  readonly dateTo?: Date;
  readonly categoryCode?: RadiologyTestCategory;
  readonly doctorId?: string;
  readonly page: number;
  readonly size: number;
  readonly sortBy?: "approvedAt" | "publishedAt" | "orderDate" | "testName";
  readonly sortDirection?: "asc" | "desc";
}

export interface RadiologyPatientSummaryDto {
  readonly id: string;
  readonly patientId: string;
  readonly firstName: string;
  readonly lastName: string;
}

export interface RadiologyDoctorSummaryDto {
  readonly id: string;
  readonly doctorCode: string | null;
  readonly firstName: string;
  readonly lastName: string;
}

export interface RadiologyTestResponseDto {
  readonly id: string;
  readonly testCode: string;
  readonly name: string;
  readonly categoryCode: RadiologyTestCategory;
  readonly modality: string | null;
  readonly bodyPart: string | null;
  readonly description: string | null;
  readonly price: number;
  readonly durationMinutes: number | null;
  readonly preparation: string | null;
  readonly departmentId: string | null;
  readonly active: boolean;
  readonly createdAt: string;
  readonly updatedAt: string;
  readonly version: number;
}

export interface RadiologyOrderItemResponseDto {
  readonly id: string;
  readonly radiologyOrderId: string;
  readonly radiologyTestId: string | null;
  readonly radiologyServiceId: string | null;
  readonly lineNumber: number;
  readonly status: RadiologyOrderStatus;
  readonly priceSnapshot: number;
  readonly testCodeSnapshot: string;
  readonly testNameSnapshot: string;
  readonly categorySnapshot: RadiologyTestCategory;
  readonly serviceNumberSnapshot: string | null;
  readonly serviceNameSnapshot: string | null;
  readonly serviceCategorySnapshot: string | null;
  readonly clinicalDescriptionSnapshot: string | null;
  readonly preparationInstructionsSnapshot: string | null;
  readonly estimatedDurationMinutesSnapshot: number | null;
  readonly modalitySnapshot: string | null;
  readonly bodyPartSnapshot: string | null;
  readonly imagingStartedAt: string | null;
  readonly imagingCompletedAt: string | null;
  readonly resultPendingAt: string | null;
  readonly approvedAt: string | null;
  readonly cancellationReason: string | null;
  readonly cancelledAt: string | null;
  readonly rejectionReason: string | null;
  readonly repeatReason: string | null;
  readonly createdAt: string;
  readonly updatedAt: string;
  readonly version: number;
}

export interface RadiologyResultResponseDto {
  readonly id: string;
  readonly radiologyOrderItemId: string;
  readonly resultText: string | null;
  readonly resultJson: Record<string, unknown> | null;
  readonly findings: string | null;
  readonly impression: string | null;
  readonly recommendation: string | null;
  readonly enteredBy: string;
  readonly approvedBy: string | null;
  readonly approvedAt: string | null;
  readonly approvalNotes: string | null;
  readonly publishedAt: string | null;
  readonly createdAt: string;
  readonly updatedAt: string;
  readonly version: number;
}

export interface RadiologyOrderResponseDto {
  readonly id: string;
  readonly orderNumber: string;
  readonly patientId: string;
  readonly doctorId: string | null;
  readonly departmentId: string | null;
  readonly appointmentId: string | null;
  readonly encounterId: string | null;
  readonly pfaId: string | null;
  readonly status: RadiologyOrderStatus;
  readonly sourceType: string | null;
  readonly sourceReference: string | null;
  readonly priority: RadiologyPriority;
  readonly orderDate: string;
  readonly scheduledAt: string | null;
  readonly imagingStartedAt: string | null;
  readonly imagingCompletedAt: string | null;
  readonly resultPendingAt: string | null;
  readonly approvedAt: string | null;
  readonly notes: string | null;
  readonly cancellationReason: string | null;
  readonly cancelledAt: string | null;
  readonly rejectionReason: string | null;
  readonly repeatReason: string | null;
  readonly createdAt: string;
  readonly updatedAt: string;
  readonly version: number;
  readonly patient: RadiologyPatientSummaryDto | null;
  readonly doctor: RadiologyDoctorSummaryDto | null;
  readonly items: readonly RadiologyOrderItemResponseDto[];
}

export interface PatientRadiologyHistoryResponseDto {
  readonly resultId: string;
  readonly radiologyOrderId: string;
  readonly radiologyOrderItemId: string;
  readonly orderNumber: string;
  readonly orderDate: string;
  readonly testName: string;
  readonly testCode: string;
  readonly serviceNumber: string | null;
  readonly serviceName: string | null;
  readonly serviceCategory: string | null;
  readonly category: RadiologyTestCategory;
  readonly doctor: RadiologyDoctorSummaryDto | null;
  readonly approvedAt: string;
  readonly publishedAt: string;
  readonly resultText: string | null;
  readonly findings: string | null;
  readonly impression: string | null;
  readonly recommendation: string | null;
}

export interface PaginatedResponseDto<TItem> {
  readonly content: readonly TItem[];
  readonly page: number;
  readonly size: number;
  readonly totalElements: number;
  readonly totalPages: number;
}
