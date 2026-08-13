export type RadiologyOrderStatus =
  | 'DRAFT'
  | 'ORDERED'
  | 'SCHEDULED'
  | 'IN_PROGRESS'
  | 'COMPLETED'
  | 'RESULT_PENDING'
  | 'RESULT_APPROVED'
  | 'CANCELLED'
  | 'REJECTED'
  | 'REPEAT_REQUIRED';

export type RadiologyPriority = 'ROUTINE' | 'URGENT' | 'STAT';

export interface PaginatedResponseDto<TItem> {
  readonly content: readonly TItem[];
  readonly page: number;
  readonly size: number;
  readonly totalElements: number;
  readonly totalPages: number;
}

export interface RadiologyServiceCategoryResponseDto {
  readonly id: string;
  readonly categoryNumber: string;
  readonly businessCode: string;
  readonly name: string;
  readonly description: string | null;
  readonly active: boolean;
  readonly createdAt: string;
  readonly updatedAt: string;
  readonly version: number;
}

export interface RadiologyServiceMasterResponseDto {
  readonly id: string;
  readonly serviceNumber: string;
  readonly serviceName: string;
  readonly shortName: string | null;
  readonly categoryId: string;
  readonly category: {
    readonly categoryNumber: string;
    readonly businessCode: string;
    readonly name: string;
  } | null;
  readonly departmentId: string | null;
  readonly department: { readonly deptCode: string; readonly name: string } | null;
  readonly clinicalDescription: string | null;
  readonly preparationInstructions: string | null;
  readonly estimatedDurationMinutes: number | null;
  readonly turnaroundTimeMinutes: number | null;
  readonly requiresContrast: boolean;
  readonly requiresFasting: boolean;
  readonly requiresConsent: boolean;
  readonly genderRestriction: string | null;
  readonly minAgeYears: number | null;
  readonly maxAgeYears: number | null;
  readonly defaultPriority: string;
  readonly defaultNotes: string | null;
  readonly status: 'ACTIVE' | 'INACTIVE' | string;
  readonly displayOrder: number;
  readonly active: boolean;
  readonly createdAt: string;
  readonly updatedAt: string;
  readonly version: number;
}

export interface RadiologyBillingMappingResponseDto {
  readonly radiologyServiceNumber: string;
  readonly radiologyServiceName: string;
  readonly billingServiceCode: string;
  readonly billingServiceName: string;
  readonly billingServiceVersion: string;
  readonly status: 'ACTIVE' | 'INACTIVE' | 'PENDING_CONFIGURATION';
  readonly effectiveFrom: string | null;
  readonly effectiveTo: string | null;
  readonly price: number | null;
  readonly amount: number | null;
  readonly currencyCode: string;
  readonly unit: string | null;
  readonly billingServiceVersionNumber: number | null;
  readonly asOf: string;
  readonly resolvedAt: string;
  readonly configurationStatus: string;
  readonly mappingState: 'CONFIGURED' | 'PENDING_CONFIGURATION';
  readonly resolutionStatus: 'RESOLVED' | 'PENDING_CONFIGURATION';
  readonly version: number;
}

export interface UpsertRadiologyBillingMappingDto {
  readonly billingServiceVersionId: string;
  readonly status?: 'ACTIVE' | 'INACTIVE';
  readonly effectiveFrom?: string;
  readonly effectiveTo?: string | null;
  readonly expectedVersion?: number;
}

export interface RadiologyTestResponseDto {
  readonly id: string;
  readonly testCode: string;
  readonly name: string;
  readonly categoryCode: string;
  readonly modality: string | null;
  readonly bodyPart: string | null;
  readonly price: number;
  readonly active: boolean;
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
  readonly categorySnapshot: string;
  readonly serviceNumberSnapshot: string | null;
  readonly serviceNameSnapshot: string | null;
  readonly serviceCategorySnapshot: string | null;
  readonly clinicalDescriptionSnapshot: string | null;
  readonly preparationInstructionsSnapshot: string | null;
  readonly estimatedDurationMinutesSnapshot: number | null;
  readonly modalitySnapshot: string | null;
  readonly bodyPartSnapshot: string | null;
  readonly version: number;
}

export interface RadiologyOrderResponseDto {
  readonly id: string;
  readonly orderNumber: string;
  readonly patientId: string;
  readonly doctorId: string | null;
  readonly departmentId: string | null;
  readonly status: RadiologyOrderStatus;
  readonly priority: RadiologyPriority;
  readonly orderDate: string;
  readonly scheduledAt: string | null;
  readonly notes: string | null;
  readonly cancellationReason: string | null;
  readonly version: number;
  readonly patient: {
    readonly id: string;
    readonly patientId: string;
    readonly firstName: string;
    readonly lastName: string;
  } | null;
  readonly doctor: {
    readonly id: string;
    readonly doctorCode: string | null;
    readonly firstName: string;
    readonly lastName: string;
  } | null;
  readonly items: readonly RadiologyOrderItemResponseDto[];
}

export interface SearchRadiologyOrdersDto {
  readonly search?: string;
  readonly status?: RadiologyOrderStatus;
  readonly priority?: RadiologyPriority;
  readonly page: number;
  readonly size: number;
  readonly sortBy?: 'createdAt' | 'updatedAt' | 'orderDate' | 'scheduledAt';
  readonly sortDirection?: 'asc' | 'desc';
}

export interface CreateRadiologyOrderDto {
  readonly patientId: string;
  readonly doctorId?: string;
  readonly departmentId?: string;
  readonly priority?: RadiologyPriority;
  readonly scheduledAt?: string;
  readonly notes?: string;
  readonly items: readonly { readonly radiologyServiceId: string; readonly lineNumber: number }[];
}

export interface RadiologyResultResponseDto {
  readonly id: string;
  readonly radiologyOrderItemId: string;
  readonly resultText: string | null;
  readonly findings: string | null;
  readonly impression: string | null;
  readonly recommendation: string | null;
  readonly approvedAt: string | null;
  readonly version: number;
}

export interface PatientRadiologyHistoryResponseDto {
  readonly orderNumber: string;
  readonly orderDate: string;
  readonly testCode: string;
  readonly testName: string;
  readonly category: string;
  readonly serviceNumber: string | null;
  readonly serviceName: string | null;
  readonly serviceCategory: string | null;
  readonly resultText: string | null;
  readonly findings: string | null;
  readonly impression: string | null;
  readonly recommendation: string | null;
  readonly approvedAt: string | null;
  readonly publishedAt: string | null;
  readonly doctor: {
    readonly doctorCode: string | null;
    readonly firstName: string;
    readonly lastName: string;
  } | null;
}
