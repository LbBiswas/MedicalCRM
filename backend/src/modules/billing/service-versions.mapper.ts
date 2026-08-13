import type { BillingServiceVersionLookupDto } from "./service-versions.dto";
import type { BillingServiceVersionLookupRecord } from "./service-versions.repository.interface";

export function mapBillingServiceVersion(
  version: BillingServiceVersionLookupRecord
): BillingServiceVersionLookupDto {
  return {
    serviceVersionId: version.id,
    serviceId: version.service.id,
    serviceName: version.service.serviceName,
    serviceCode: version.service.serviceCode,
    category: version.service.category,
    price: Number(version.price),
    unit: version.unit,
    approvalStatus: version.approvalStatus,
    status: version.service.status,
    versionNumber: version.versionNumber,
    effectiveFrom: toDateString(version.effectiveFrom),
    effectiveTo: version.effectiveTo ? toDateString(version.effectiveTo) : null
  };
}

function toDateString(value: Date): string {
  return value.toISOString().slice(0, 10);
}
