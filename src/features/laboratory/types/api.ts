import type { LabOrderItemStatus, LabOrderStatus, LabPriority, LabTestCategory } from './enums';

export interface PaginatedResponseDto<TItem> {
  readonly content: readonly TItem[];
  readonly page: number;
  readonly size: number;
  readonly totalElements: number;
  readonly totalPages: number;
}

export interface CreateLabTestDto {
  readonly testCode: string;
  readonly name: string;
  readonly categoryCode: LabTestCategory;
  readonly description?: string;
  readonly price: number;
  readonly durationMinutes?: number;
  readonly preparation?: string;
  readonly departmentId?: string;
  readonly active?: boolean;
}

export interface UpdateLabTestDto extends Partial<CreateLabTestDto> {
  readonly description?: string | null;
  readonly durationMinutes?: number | null;
  readonly preparation?: string | null;
  readonly departmentId?: string | null;
  readonly expectedVersion: number;
}

export interface SearchLabTestsDto {
  readonly search?: string;
  readonly categoryCode?: LabTestCategory;
  readonly departmentId?: string;
  readonly active?: boolean;
  readonly page: number;
  readonly size: number;
  readonly sortBy?: 'createdAt' | 'updatedAt' | 'name' | 'testCode';
  readonly sortDirection?: 'asc' | 'desc';
}

export interface LabOrderItemInputDto {
  readonly labTestId: string;
  readonly lineNumber: number;
}

export interface CreateLabOrderDto {
  readonly patientId: string;
  readonly doctorId?: string;
  readonly encounterId?: string;
  readonly sourceType?: string;
  readonly sourceReference?: string;
  readonly priority?: LabPriority;
  readonly scheduledAt?: string;
  readonly notes?: string;
  readonly items: readonly LabOrderItemInputDto[];
}

export interface SearchLabOrdersDto {
  readonly search?: string;
  readonly patientId?: string;
  readonly doctorId?: string;
  readonly status?: LabOrderStatus;
  readonly priority?: LabPriority;
  readonly dateFrom?: Date | string;
  readonly dateTo?: Date | string;
  readonly page: number;
  readonly size: number;
  readonly sortBy?: 'createdAt' | 'updatedAt' | 'orderDate';
  readonly sortDirection?: 'asc' | 'desc';
}

export interface LabPatientSummaryDto {
  readonly id: string;
  readonly patientId: string;
  readonly firstName: string;
  readonly lastName: string;
}

export interface LabDoctorSummaryDto {
  readonly id: string;
  readonly doctorCode: string | null;
  readonly firstName: string;
  readonly lastName: string;
}

export interface UpdateLabOrderStatusDto {
  readonly status: LabOrderStatus;
  readonly expectedVersion: number;
}

export interface CancelLabOrderDto {
  readonly cancellationReason: string;
  readonly expectedVersion: number;
}

export interface UpdateLabOrderItemStatusDto {
  readonly status: LabOrderItemStatus;
  readonly expectedVersion: number;
}

export interface EnterLabResultDto {
  readonly resultText?: string;
  readonly resultJson?: Record<string, unknown>;
  readonly abnormalFlag?: boolean;
  readonly referenceRange?: string;
  readonly unit?: string;
  readonly interpretation?: string;
}

export interface UpdateLabResultDto extends EnterLabResultDto {
  readonly expectedVersion: number;
}

export interface VerifyLabResultDto {
  readonly verificationNotes?: string;
  readonly expectedVersion: number;
}

export interface PatientLabHistoryQueryDto {
  readonly dateFrom?: Date | string;
  readonly dateTo?: Date | string;
  readonly categoryCode?: LabTestCategory;
  readonly doctorId?: string;
  readonly abnormalFlag?: boolean;
  readonly page: number;
  readonly size: number;
  readonly sortBy?: 'verifiedAt' | 'publishedAt' | 'orderDate' | 'testName';
  readonly sortDirection?: 'asc' | 'desc';
}

export interface LabTestResponseDto {
  readonly id: string;
  readonly testCode: string;
  readonly name: string;
  readonly categoryCode: LabTestCategory;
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

export type LaboratoryBillingMappingStatus = 'ACTIVE' | 'INACTIVE';

export interface UpsertLaboratoryBillingMappingDto {
  readonly billingServiceVersionId: string;
  readonly status?: LaboratoryBillingMappingStatus;
  readonly effectiveFrom?: string;
  readonly effectiveTo?: string | null;
  readonly expectedVersion?: number;
}

export interface LaboratoryBillingMappingPreviewDto {
  readonly billingServiceVersionId: string;
  readonly effectiveFrom?: string;
  readonly effectiveTo?: string | null;
}

export interface LaboratoryBillingMappingResponseDto {
  readonly labTestCode: string;
  readonly labTestName: string;
  readonly billingServiceCode: string;
  readonly billingServiceName: string;
  readonly billingServiceVersion: string;
  readonly status: LaboratoryBillingMappingStatus | 'PENDING_CONFIGURATION';
  readonly effectiveFrom: string | null;
  readonly effectiveTo: string | null;
  readonly price: number | null;
  readonly amount: number | null;
  readonly currencyCode: string;
  readonly unit: string | null;
  readonly billingServiceVersionNumber: number | null;
  readonly asOf: string;
  readonly resolvedAt: string;
  readonly tax: {
    readonly taxCode: string;
    readonly taxName: string;
    readonly rate: number;
  } | null;
  readonly discountRule: {
    readonly ruleCode: string;
    readonly ruleName: string;
    readonly authorizationLevel: string;
    readonly status: string;
  } | null;
  readonly configurationStatus: string;
  readonly mappingState: 'CONFIGURED' | 'PENDING_CONFIGURATION';
  readonly resolutionStatus: 'RESOLVED' | 'PENDING_CONFIGURATION';
  readonly version: number;
}

export interface LabOrderItemResponseDto {
  readonly id: string;
  readonly labOrderId: string;
  readonly labTestId: string;
  readonly lineNumber: number;
  readonly status: LabOrderItemStatus;
  readonly priceSnapshot: number;
  readonly testCodeSnapshot: string;
  readonly testNameSnapshot: string;
  readonly categorySnapshot: LabTestCategory;
  readonly sampleRequired: boolean;
  readonly sampleCollectedAt: string | null;
  readonly sampleCollectedById: string | null;
  readonly sampleReceivedAt: string | null;
  readonly sampleReceivedById: string | null;
  readonly testingStartedAt: string | null;
  readonly completedAt: string | null;
  readonly cancelledAt: string | null;
  readonly cancellationReason: string | null;
  readonly createdAt: string;
  readonly updatedAt: string;
  readonly version: number;
}

export interface LabResultResponseDto {
  readonly id: string;
  readonly labOrderItemId: string;
  readonly resultText: string | null;
  readonly resultJson: Record<string, unknown> | null;
  readonly abnormalFlag: boolean;
  readonly referenceRange: string | null;
  readonly unit: string | null;
  readonly interpretation: string | null;
  readonly enteredBy: string;
  readonly verifiedBy: string | null;
  readonly verifiedAt: string | null;
  readonly verificationNotes: string | null;
  readonly publishedAt: string | null;
  readonly createdAt: string;
  readonly updatedAt: string;
  readonly version: number;
}

export interface PatientLabHistoryDoctorDto {
  readonly id: string;
  readonly doctorCode: string | null;
  readonly firstName: string;
  readonly lastName: string;
}

export interface PatientLabHistoryResponseDto {
  readonly resultId: string;
  readonly labOrderId: string;
  readonly labOrderItemId: string;
  readonly orderNumber: string;
  readonly orderDate: string;
  readonly testName: string;
  readonly testCode: string;
  readonly category: LabTestCategory;
  readonly doctor: PatientLabHistoryDoctorDto | null;
  readonly verifiedAt: string;
  readonly publishedAt: string;
  readonly resultText: string | null;
  readonly resultJson: Record<string, unknown> | null;
  readonly unit: string | null;
  readonly referenceRange: string | null;
  readonly interpretation: string | null;
  readonly abnormalFlag: boolean;
}

export interface LabOrderResponseDto {
  readonly id: string;
  readonly orderNumber: string;
  readonly patientId: string;
  readonly doctorId: string | null;
  readonly encounterId: string | null;
  readonly status: LabOrderStatus;
  readonly sourceType: string | null;
  readonly sourceReference: string | null;
  readonly priority: LabPriority;
  readonly orderDate: string;
  readonly scheduledAt: string | null;
  readonly sampleCollectedAt: string | null;
  readonly sampleReceivedAt: string | null;
  readonly testingStartedAt: string | null;
  readonly completedAt: string | null;
  readonly publishedAt: string | null;
  readonly notes: string | null;
  readonly cancellationReason: string | null;
  readonly cancelledAt: string | null;
  readonly createdAt: string;
  readonly updatedAt: string;
  readonly version: number;
  readonly patient: LabPatientSummaryDto | null;
  readonly doctor: LabDoctorSummaryDto | null;
  readonly items: readonly LabOrderItemResponseDto[];
}
