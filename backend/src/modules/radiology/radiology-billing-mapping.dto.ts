export type RadiologyBillingMappingStatus = "ACTIVE" | "INACTIVE";

export interface UpsertRadiologyBillingMappingDto {
  readonly billingServiceVersionId: string;
  readonly status?: RadiologyBillingMappingStatus;
  readonly effectiveFrom?: string;
  readonly effectiveTo?: string | null;
  readonly expectedVersion?: number;
}

export interface RadiologyBillingMappingResolutionQueryDto {
  readonly asOf?: string | Date;
}

export interface RadiologyBillingMappingResponseDto {
  readonly radiologyServiceNumber: string;
  readonly radiologyServiceName: string;
  readonly billingServiceCode: string;
  readonly billingServiceName: string;
  readonly billingServiceVersion: string;
  readonly status: RadiologyBillingMappingStatus | "PENDING_CONFIGURATION";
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
  readonly mappingState: "CONFIGURED" | "PENDING_CONFIGURATION";
  readonly resolutionStatus: "RESOLVED" | "PENDING_CONFIGURATION";
  readonly version: number;
}
