import type {
  BillingServiceManagementDto,
  BillingServiceVersionManagementDto
} from "./catalog-management.dto";
import type {
  BillingServiceManagementRecord,
  BillingServiceVersionManagementRecord
} from "./catalog-management.repository.interface";

const isoDate = (value: Date): string => value.toISOString();
const optionalIsoDate = (value: Date | null): string | null => (value ? value.toISOString() : null);

export function mapBillingServiceVersionManagement(
  record: BillingServiceVersionManagementRecord
): BillingServiceVersionManagementDto {
  return {
    versionNumber: record.versionNumber,
    price: Number(record.price),
    unit: record.unit,
    approvalStatus: record.approvalStatus,
    effectiveFrom: isoDate(record.effectiveFrom),
    effectiveTo: optionalIsoDate(record.effectiveTo),
    createdAt: isoDate(record.createdAt),
    updatedAt: isoDate(record.updatedAt)
  };
}

export function mapBillingServiceManagement(
  record: BillingServiceManagementRecord
): BillingServiceManagementDto {
  const versions = record.versions.map(mapBillingServiceVersionManagement);
  return {
    serviceCode: record.serviceCode,
    serviceName: record.serviceName,
    category: record.category,
    status: record.status,
    versionCount: record._count.versions,
    latestVersion: versions[0] ?? null,
    createdAt: isoDate(record.createdAt),
    updatedAt: isoDate(record.updatedAt),
    version: record.version
  };
}
