import { BusinessRuleError } from "../../shared/errors/app-error";
import { PrismaPatientFinancialAccountsRepository } from "./patient-financial-accounts.repository";
import type { PatientFinancialAccountsRepository } from "./patient-financial-accounts.repository.interface";
import { EnterpriseChargeAggregationReadRepository } from "./charge-aggregation.repository";
import type {
  PendingChargeAggregationReadModel,
  PendingChargeGroupBy,
  PendingChargeGroupReadModel,
  PendingChargeReadModel,
  PendingChargeRecord,
  PendingChargeSearchInput,
  PendingChargeSheetReadRecord,
  PendingChargeSourceNavigationReadModel,
  PendingChargeSnapshotReadModel,
  PendingChargeSortBy,
  PendingChargeSummaryReadModel
} from "./charge-aggregation.types";
import {
  sourceNavigationKey,
  sourceNavigationResolver,
  type SourceNavigationResolver
} from "./source-navigation.resolver";

interface PfaLookup {
  readonly id: string;
  readonly pfaNumber: string;
  readonly status: string;
}

type PfaRepository = Pick<PatientFinancialAccountsRepository, "findByPatientId">;
type PendingChargeReadRepository = Pick<
  EnterpriseChargeAggregationReadRepository,
  "searchPendingChargeSheets"
>;

export class EnterpriseChargeAggregationService {
  public constructor(
    private readonly readRepository: PendingChargeReadRepository = new EnterpriseChargeAggregationReadRepository(),
    private readonly pfas: PfaRepository = new PrismaPatientFinancialAccountsRepository(),
    private readonly sourceResolver: SourceNavigationResolver = sourceNavigationResolver
  ) {}

  public async searchPendingCharges(
    input: PendingChargeSearchInput
  ): Promise<PendingChargeAggregationReadModel> {
    this.validateInput(input);
    const result = await this.readRepository.searchPendingChargeSheets(input);
    const pfaByPatientId = await this.loadPfas(input.hospitalId, result.content);
    const sourceFiltered = result.content.filter((sheet) => {
      if (input.departmentId && sheet.sourceDepartmentId !== input.departmentId) return false;
      const pfa = pfaByPatientId.get(sheet.patient?.id ?? "");
      if (input.pfaId && pfa?.id !== input.pfaId) return false;
      return true;
    });
    const sourceNavigationByKey = await this.loadSourceNavigation(input.hospitalId, sourceFiltered);
    const charges = sourceFiltered.flatMap((sheet) =>
      mapCharges(sheet, pfaByPatientId.get(sheet.patient?.id ?? ""), sourceNavigationByKey)
    );
    const filtered = applyFilters(charges, input);
    const sorted = sortCharges(filtered, input.sortBy ?? "date", input.sortDirection ?? "desc");
    const pageContent = paginate(sorted, input.page, input.size);

    return {
      content: pageContent,
      groups: groupCharges(sorted, input.groupBy),
      summary: buildSummary(sorted),
      page: input.page,
      size: input.size,
      totalElements: sorted.length,
      totalPages: Math.ceil(sorted.length / input.size)
    };
  }

  private validateInput(input: PendingChargeSearchInput): void {
    if (!input.hospitalId) throw new BusinessRuleError("Hospital context is required");
    if (input.page < 0) throw new BusinessRuleError("Page must be greater than or equal to zero");
    if (input.size <= 0) throw new BusinessRuleError("Size must be greater than zero");
  }

  private async loadPfas(
    hospitalId: string,
    chargeSheets: readonly PendingChargeSheetReadRecord[]
  ): Promise<Map<string, PfaLookup>> {
    const patientIds = [
      ...new Set(
        chargeSheets
          .map((sheet) => sheet.patient?.id)
          .filter((patientId): patientId is string => Boolean(patientId))
      )
    ];
    const entries = await Promise.all(
      patientIds.map(async (patientId) => {
        const pfa = await this.pfas.findByPatientId(hospitalId, patientId);
        const lookup: PfaLookup | null = pfa
          ? { id: pfa.id, pfaNumber: pfa.pfaNumber, status: pfa.status }
          : null;
        return [patientId, lookup] as const;
      })
    );
    const pfas = new Map<string, PfaLookup>();
    entries.forEach(([patientId, pfa]) => {
      if (pfa) pfas.set(patientId, pfa);
    });
    return pfas;
  }

  private async loadSourceNavigation(
    hospitalId: string,
    chargeSheets: readonly PendingChargeSheetReadRecord[]
  ) {
    const input = chargeSheets.flatMap((sheet) =>
      sheet.charges.map((charge) => ({
        hospitalId,
        sourceModule: sheet.sourceModule,
        sourceReference: charge.sourceReference ?? sheet.sourceReference
      }))
    );
    if (input.length === 0) return new Map();
    return this.sourceResolver.resolve(input);
  }
}

function mapCharges(
  sheet: PendingChargeSheetReadRecord,
  pfa: PfaLookup | undefined,
  sourceNavigationByKey: ReadonlyMap<string, PendingChargeSourceNavigationReadModel>
): readonly PendingChargeReadModel[] {
  if (!sheet.patient) return [];
  return sheet.charges.map((charge) => {
    const snapshot = readSnapshot(charge);
    const serviceName = snapshot.serviceName || "Not available";
    const sourceReference = charge.sourceReference ?? sheet.sourceReference;
    return {
      businessIdentifier: charge.chargeNumber,
      chargeNumber: charge.chargeNumber,
      chargeSheetNumber: sheet.chargeSheetNumber,
      patient: {
        patientNumber: sheet.patient?.patientId ?? "Not available",
        displayName:
          [sheet.patient?.firstName, sheet.patient?.lastName].filter(Boolean).join(" ") ||
          "Not available",
        phone: sheet.patient?.phone ?? "Not available",
        dateOfBirth: sheet.patient?.dateOfBirth.toISOString() ?? null,
        genderCode: sheet.patient?.genderCode ?? null,
        status: sheet.patient?.status ?? null
      },
      pfa: pfa ? { pfaNumber: pfa.pfaNumber, status: pfa.status } : null,
      department: humanize(sheet.sourceModule),
      sourceModule: sheet.sourceModule,
      sourceReference,
      sourceNavigation:
        sourceNavigationByKey.get(sourceNavigationKey(sheet.sourceModule, sourceReference)) ?? null,
      chargeType: snapshot.category ?? humanize(sheet.sourceModule),
      serviceName,
      serviceVersion: snapshot.serviceVersion,
      pricingPolicyVersion: snapshot.pricingPolicyVersion,
      quantity: Number(charge.quantity),
      unitPriceSnapshot: snapshot.unitPrice,
      discountSnapshot: snapshot.discount,
      taxSnapshot: snapshot.tax,
      netAmount: Number(charge.amount),
      financialStatus: charge.invoiceCoverageStatus || charge.postingStatus || charge.status,
      createdDate: charge.createdAt.toISOString(),
      snapshot
    };
  });
}

function readSnapshot(charge: PendingChargeRecord): PendingChargeSnapshotReadModel {
  const snapshot = isRecord(charge.serviceSnapshot) ? charge.serviceSnapshot : {};
  return {
    serviceCode: readString(snapshot, "serviceCode"),
    serviceName:
      readString(snapshot, "serviceName") ?? readString(snapshot, "name") ?? "Not available",
    category: readString(snapshot, "category"),
    serviceVersion: readNumber(snapshot, "versionNumber"),
    pricingPolicyVersion: readNumber(snapshot, "pricingPolicyVersion"),
    unitPrice: readNumber(snapshot, "unitPrice") ?? readNumber(snapshot, "price"),
    discount: snapshot.discountRule ?? snapshot.discount ?? null,
    tax: snapshot.tax ?? null
  };
}

function applyFilters(
  charges: readonly PendingChargeReadModel[],
  input: PendingChargeSearchInput
): readonly PendingChargeReadModel[] {
  return charges.filter((charge) => {
    if (input.financialStatus && charge.financialStatus !== input.financialStatus) return false;
    if (
      input.chargeNumber &&
      !charge.chargeNumber.toLowerCase().includes(input.chargeNumber.toLowerCase())
    ) {
      return false;
    }
    const createdAt = new Date(charge.createdDate);
    if (input.dateFrom && createdAt < input.dateFrom) return false;
    if (input.dateTo && createdAt > input.dateTo) return false;
    return true;
  });
}

function sortCharges(
  charges: readonly PendingChargeReadModel[],
  sortBy: PendingChargeSortBy,
  direction: "asc" | "desc"
): readonly PendingChargeReadModel[] {
  const multiplier = direction === "asc" ? 1 : -1;
  return [...charges].sort((left, right) => compareCharge(left, right, sortBy) * multiplier);
}

function compareCharge(
  left: PendingChargeReadModel,
  right: PendingChargeReadModel,
  sortBy: PendingChargeSortBy
): number {
  if (sortBy === "amount") return left.netAmount - right.netAmount;
  if (sortBy === "date") return left.createdDate.localeCompare(right.createdDate);
  if (sortBy === "department") return left.department.localeCompare(right.department);
  if (sortBy === "status") return left.financialStatus.localeCompare(right.financialStatus);
  if (sortBy === "service") return left.serviceName.localeCompare(right.serviceName);
  return left.chargeNumber.localeCompare(right.chargeNumber);
}

function groupCharges(
  charges: readonly PendingChargeReadModel[],
  groupBy: PendingChargeGroupBy | undefined
): readonly PendingChargeGroupReadModel[] {
  if (!groupBy) return [];
  const groups = new Map<string, PendingChargeReadModel[]>();
  charges.forEach((charge) => {
    const key = groupKey(charge, groupBy);
    groups.set(key, [...(groups.get(key) ?? []), charge]);
  });
  return [...groups.entries()].map(([key, groupCharges]) => ({
    key,
    label: key,
    chargeCount: groupCharges.length,
    pendingAmount: sumPendingAmount(groupCharges),
    charges: groupCharges
  }));
}

function groupKey(charge: PendingChargeReadModel, groupBy: PendingChargeGroupBy): string {
  if (groupBy === "department") return charge.department;
  if (groupBy === "sourceModule") return humanize(charge.sourceModule);
  if (groupBy === "financialStatus") return charge.financialStatus;
  if (groupBy === "chargeType") return charge.chargeType;
  if (groupBy === "service") return charge.serviceName;
  if (groupBy === "patient") return charge.patient.patientNumber;
  return charge.pfa?.pfaNumber ?? "Not available";
}

function buildSummary(charges: readonly PendingChargeReadModel[]): PendingChargeSummaryReadModel {
  return {
    chargeCount: charges.length,
    departmentCount: new Set(charges.map((charge) => charge.department)).size,
    pendingAmount: charges.length > 0 ? sumPendingAmount(charges) : null
  };
}

function sumPendingAmount(charges: readonly PendingChargeReadModel[]): number {
  return roundMoney(charges.reduce((sum, charge) => sum + charge.netAmount, 0));
}

function paginate<T>(items: readonly T[], page: number, size: number): readonly T[] {
  return items.slice(page * size, page * size + size);
}

function readString(record: Record<string, unknown>, key: string): string | null {
  const value = record[key];
  return typeof value === "string" && value.trim().length > 0 ? value : null;
}

function readNumber(record: Record<string, unknown>, key: string): number | null {
  const value = record[key];
  const numberValue = typeof value === "number" ? value : Number(value);
  return Number.isFinite(numberValue) ? numberValue : null;
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function humanize(value: string): string {
  return value
    .replace(/_/g, " ")
    .toLowerCase()
    .replace(/\b\w/g, (character) => character.toUpperCase());
}

function roundMoney(value: number): number {
  return Math.round((value + Number.EPSILON) * 100) / 100;
}

export const enterpriseChargeAggregationService = new EnterpriseChargeAggregationService();
