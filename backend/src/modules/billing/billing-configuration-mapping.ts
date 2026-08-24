import { BusinessRuleError } from "../../shared/errors/app-error";

export const ENTERPRISE_CONSULTATION_CONFIGURATION_TYPES = [
  "OPD_CONSULTATION",
  "IPD_CONSULTATION",
  "EMERGENCY_CONSULTATION",
  "FOLLOW_UP_CONSULTATION",
  "TELE_CONSULTATION"
] as const;

export const ENTERPRISE_FUTURE_CONFIGURATION_TYPES = [
  "LABORATORY",
  "RADIOLOGY",
  "PHARMACY",
  "PROCEDURE",
  "ROOM",
  "NURSING",
  "PACKAGE"
] as const;

type MappingScope = "doctor" | "department" | "hospital";

export interface EnterpriseBillingMappingContext {
  readonly hospitalId: string;
  readonly doctorId?: string | null;
  readonly departmentId?: string | null;
  readonly configurationKey?: string | null;
  readonly visitType?: string | null;
  readonly asOf?: Date;
}

export interface EnterpriseBillingMappingResult {
  readonly serviceVersionId: string;
  readonly billingServiceId?: string;
  readonly pricingVersionId?: string;
  readonly businessIdentifier?: string;
  readonly priority?: number;
  readonly scope: MappingScope;
}

interface EnterpriseBillingMappingEntry {
  readonly configurationKey?: string;
  readonly hospitalId?: string;
  readonly departmentId?: string | null;
  readonly doctorId?: string | null;
  readonly visitType?: string | null;
  readonly billingServiceId?: string;
  readonly billingServiceVersionId?: string;
  readonly serviceVersionId?: string;
  readonly pricingVersionId?: string;
  readonly status?: string;
  readonly effectiveFrom?: string | Date | null;
  readonly effectiveTo?: string | Date | null;
  readonly priority?: number;
  readonly remarks?: string;
  readonly businessIdentifier?: string;
}

export function resolveEnterpriseBillingMapping(
  configurationValue: unknown,
  context: EnterpriseBillingMappingContext
): EnterpriseBillingMappingResult {
  const mappings = readMappings(configurationValue);
  const activeMappings = preferExactConfigurationKey(
    mappings.filter((mapping) => isActiveMapping(mapping, context)),
    context.configurationKey
  );
  const doctorWinner = resolveSingleWinner(
    activeMappings.filter((mapping) => mapping.doctorId === context.doctorId),
    "doctor"
  );
  if (doctorWinner) return toResult(doctorWinner, "doctor");

  const departmentWinner = resolveSingleWinner(
    activeMappings.filter(
      (mapping) => !mapping.doctorId && mapping.departmentId === context.departmentId
    ),
    "department"
  );
  if (departmentWinner) return toResult(departmentWinner, "department");

  const hospitalWinner = resolveSingleWinner(
    activeMappings.filter((mapping) => !mapping.doctorId && !mapping.departmentId),
    "hospital"
  );
  if (hospitalWinner) return toResult(hospitalWinner, "hospital");

  throw new BusinessRuleError("Consultation service version mapping is required");
}

function readMappings(configurationValue: unknown): EnterpriseBillingMappingEntry[] {
  if (
    !configurationValue ||
    typeof configurationValue !== "object" ||
    Array.isArray(configurationValue)
  ) {
    return [];
  }

  const record = configurationValue as Record<string, unknown>;
  if (Array.isArray(record.mappings)) {
    return record.mappings.filter(isMappingEntry);
  }

  return readLegacyMappings(record);
}

function readLegacyMappings(record: Record<string, unknown>): EnterpriseBillingMappingEntry[] {
  const mappings: EnterpriseBillingMappingEntry[] = [];
  for (const mapping of readLegacyScopedMappings(record.doctorMappings, "doctorId")) {
    mappings.push(mapping);
  }
  for (const mapping of readLegacyScopedMappings(record.departmentMappings, "departmentId")) {
    mappings.push(mapping);
  }

  const defaultServiceVersionId = record.defaultServiceVersionId ?? record.serviceVersionId;
  if (typeof defaultServiceVersionId === "string") {
    mappings.push({
      serviceVersionId: defaultServiceVersionId,
      businessIdentifier:
        typeof record.businessIdentifier === "string" ? record.businessIdentifier : undefined
    });
  }
  return mappings;
}

function readLegacyScopedMappings(
  mapping: unknown,
  scopeField: "doctorId" | "departmentId"
): EnterpriseBillingMappingEntry[] {
  if (!mapping || typeof mapping !== "object") return [];

  if (Array.isArray(mapping)) {
    return mapping.filter(isMappingEntry);
  }

  return Object.entries(mapping as Record<string, unknown>)
    .filter(([, serviceVersionId]) => typeof serviceVersionId === "string")
    .map(([scopeId, serviceVersionId]) => ({
      [scopeField]: scopeId,
      serviceVersionId: serviceVersionId as string
    }));
}

function isMappingEntry(value: unknown): value is EnterpriseBillingMappingEntry {
  if (!value || typeof value !== "object" || Array.isArray(value)) return false;
  const record = value as Record<string, unknown>;
  return typeof (record.serviceVersionId ?? record.billingServiceVersionId) === "string";
}

function isActiveMapping(
  mapping: EnterpriseBillingMappingEntry,
  context: EnterpriseBillingMappingContext
): boolean {
  if (mapping.hospitalId && mapping.hospitalId !== context.hospitalId) return false;
  if (mapping.status && mapping.status !== "ACTIVE") return false;
  if (
    context.configurationKey &&
    mapping.configurationKey &&
    mapping.configurationKey !== context.configurationKey
  ) {
    return false;
  }
  if (mapping.visitType && context.visitType && mapping.visitType !== context.visitType)
    return false;
  if (mapping.visitType && !context.visitType) return false;

  const asOf = toBusinessDateKey(context.asOf ?? new Date()) ?? "";
  const effectiveFrom = toBusinessDateKey(mapping.effectiveFrom);
  const effectiveTo = toBusinessDateKey(mapping.effectiveTo);
  if (effectiveFrom && effectiveFrom > asOf) return false;
  if (effectiveTo && effectiveTo < asOf) return false;
  return true;
}

function preferExactConfigurationKey(
  mappings: readonly EnterpriseBillingMappingEntry[],
  configurationKey?: string | null
): readonly EnterpriseBillingMappingEntry[] {
  if (!configurationKey) return mappings;
  const exact = mappings.filter((mapping) => mapping.configurationKey === configurationKey);
  return exact.length > 0 ? exact : mappings.filter((mapping) => !mapping.configurationKey);
}

function toBusinessDateKey(value: string | Date | null | undefined): string | undefined {
  if (!value) return undefined;
  if (typeof value === "string" && /^\d{4}-\d{2}-\d{2}/.test(value)) {
    return value.slice(0, 10);
  }
  const date = value instanceof Date ? value : new Date(value);
  if (Number.isNaN(date.getTime())) return undefined;
  const year = date.getFullYear().toString().padStart(4, "0");
  const month = (date.getMonth() + 1).toString().padStart(2, "0");
  const day = date.getDate().toString().padStart(2, "0");
  return `${year}-${month}-${day}`;
}

function resolveSingleWinner(
  mappings: readonly EnterpriseBillingMappingEntry[],
  scope: MappingScope
): EnterpriseBillingMappingEntry | undefined {
  if (mappings.length === 0) return undefined;
  const sorted = [...mappings].sort((left, right) => (right.priority ?? 0) - (left.priority ?? 0));
  const highestPriority = sorted[0]?.priority ?? 0;
  const winners = sorted.filter((mapping) => (mapping.priority ?? 0) === highestPriority);
  if (winners.length > 1) {
    throw new BusinessRuleError(`Duplicate active ${scope} consultation mapping configuration`);
  }
  return winners[0];
}

function toResult(
  mapping: EnterpriseBillingMappingEntry,
  scope: MappingScope
): EnterpriseBillingMappingResult {
  const serviceVersionId = mapping.serviceVersionId ?? mapping.billingServiceVersionId;
  if (!serviceVersionId) {
    throw new BusinessRuleError("Consultation service version mapping is required");
  }
  return {
    serviceVersionId,
    billingServiceId: mapping.billingServiceId,
    pricingVersionId: mapping.pricingVersionId,
    businessIdentifier: mapping.businessIdentifier,
    priority: mapping.priority,
    scope
  };
}
