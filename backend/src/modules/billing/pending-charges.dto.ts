import type {
  PendingChargeAggregationReadModel,
  PendingChargeGroupReadModel,
  PendingChargeReadModel,
  PendingChargeSummaryReadModel
} from "./charge-aggregation.types";

export interface PendingChargesMetadataDto {
  readonly generatedAt: string;
  readonly aggregationVersion: "EF3A.v1";
  readonly pfaNumber: string;
}

export interface PendingChargesResponseDto {
  readonly summary: PendingChargeSummaryReadModel;
  readonly departmentGroups: readonly PendingChargeGroupReadModel[];
  readonly charges: readonly PendingChargeReadModel[];
  readonly metadata: PendingChargesMetadataDto;
  readonly pagination: {
    readonly page: number;
    readonly pageSize: number;
    readonly totalRecords: number;
    readonly totalPages: number;
  };
}

export function mapPendingChargesResponse(
  aggregation: PendingChargeAggregationReadModel,
  pfaNumber: string
): PendingChargesResponseDto {
  return {
    summary: aggregation.summary,
    departmentGroups: aggregation.groups,
    charges: aggregation.content,
    metadata: {
      generatedAt: new Date().toISOString(),
      aggregationVersion: "EF3A.v1",
      pfaNumber
    },
    pagination: {
      page: aggregation.page,
      pageSize: aggregation.size,
      totalRecords: aggregation.totalElements,
      totalPages: aggregation.totalPages
    }
  };
}
