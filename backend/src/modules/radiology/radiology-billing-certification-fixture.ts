export const RADIOLOGY_BILLING_CERTIFICATION_FIXTURE = {
  billingServiceCode: "RAD-QA-FIXTURE",
  billingServiceName: "Radiology Service Billing QA Fixture",
  billingServiceCategory: "RADIOLOGY",
  billingServiceVersionNumber: 1,
  price: "2500.00",
  currencyCode: "INR",
  unit: "EACH",
  effectiveFrom: "2026-01-01",
  effectiveTo: null,
  preferredRadiologyServiceNumber: "RSV2026000001",
  radiologyCategoryNumber: "RSCAT-QA-FIXTURE",
  radiologyCategoryBusinessCode: "RADQA",
  radiologyCategoryName: "Radiology QA Fixture Category",
  radiologyServiceName: "Radiology QA Fixture Service",
  radiologyServiceShortName: "RADQA"
} as const;

export interface RadiologyBillingFixtureMappingEntry {
  readonly configurationKey: string;
  readonly radiologyServiceNumber: string;
  readonly billingServiceId: string;
  readonly billingServiceVersionId: string;
  readonly serviceVersionId: string;
  readonly businessIdentifier: string;
  readonly status: "ACTIVE";
  readonly effectiveFrom: string;
  readonly effectiveTo: string | null;
  readonly priority: number;
  readonly fixturePurpose: string;
}

interface RadiologyBillingFixtureConfigurationValue {
  readonly mappings: readonly RadiologyBillingFixtureMappingEntry[];
}

export function buildRadiologyBillingCertificationConfigurationValue(
  currentValue: unknown,
  entry: RadiologyBillingFixtureMappingEntry
): RadiologyBillingFixtureConfigurationValue {
  return {
    mappings: [
      ...readMappings(currentValue).filter(
        (mapping) =>
          mapping.radiologyServiceNumber.toUpperCase() !==
          entry.radiologyServiceNumber.toUpperCase()
      ),
      entry
    ]
  };
}

function readMappings(value: unknown): readonly RadiologyBillingFixtureMappingEntry[] {
  if (!value || typeof value !== "object" || Array.isArray(value)) return [];
  const mappings = (value as { readonly mappings?: unknown }).mappings;
  if (!Array.isArray(mappings)) return [];
  return mappings.filter(isMappingEntry);
}

function isMappingEntry(value: unknown): value is RadiologyBillingFixtureMappingEntry {
  if (!value || typeof value !== "object" || Array.isArray(value)) return false;
  const record = value as Record<string, unknown>;
  return (
    typeof record.configurationKey === "string" &&
    typeof record.radiologyServiceNumber === "string" &&
    typeof record.billingServiceId === "string" &&
    typeof record.billingServiceVersionId === "string" &&
    typeof record.serviceVersionId === "string" &&
    typeof record.businessIdentifier === "string" &&
    record.status === "ACTIVE" &&
    typeof record.effectiveFrom === "string" &&
    (typeof record.effectiveTo === "string" || record.effectiveTo === null) &&
    typeof record.priority === "number"
  );
}
