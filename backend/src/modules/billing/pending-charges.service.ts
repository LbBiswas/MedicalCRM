import { BusinessRuleError, NotFoundError } from "../../shared/errors/app-error";
import { EnterpriseChargeAggregationService } from "./charge-aggregation.service";
import type { PatientFinancialAccountsRepository } from "./patient-financial-accounts.repository.interface";
import { PrismaPatientFinancialAccountsRepository } from "./patient-financial-accounts.repository";
import { mapPendingChargesResponse, type PendingChargesResponseDto } from "./pending-charges.dto";
import type { PendingChargesQueryInput } from "./pending-charges.validators";

export interface PendingChargesServiceContext {
  readonly hospitalId: string;
  readonly actorUserId?: string;
}

type PfaRepository = Pick<PatientFinancialAccountsRepository, "findById" | "search">;

export class PendingChargesService {
  public constructor(
    private readonly aggregation: Pick<
      EnterpriseChargeAggregationService,
      "searchPendingCharges"
    > = new EnterpriseChargeAggregationService(),
    private readonly pfas: PfaRepository = new PrismaPatientFinancialAccountsRepository()
  ) {}

  public async getForPfa(
    context: PendingChargesServiceContext,
    pfaIdentifier: string,
    query: PendingChargesQueryInput
  ): Promise<PendingChargesResponseDto> {
    if (!context.hospitalId) throw new BusinessRuleError("Hospital context is required");
    const pfa = await this.resolvePfa(context.hospitalId, pfaIdentifier);
    const aggregation = await this.aggregation.searchPendingCharges({
      hospitalId: context.hospitalId,
      patientId: query.patient ?? pfa.patientId,
      pfaId: pfa.id,
      departmentId: query.department,
      sourceModule: query.sourceModule,
      chargeNumber: query.chargeNumber,
      financialStatus: query.status,
      dateFrom: query.dateFrom,
      dateTo: query.dateTo,
      sortBy: query.sortBy,
      sortDirection: query.sortDirection,
      groupBy: query.groupBy,
      page: query.page,
      size: query.pageSize
    });
    return mapPendingChargesResponse(aggregation, pfa.pfaNumber);
  }

  private async resolvePfa(hospitalId: string, identifier: string) {
    if (isUuid(identifier)) {
      const pfa = await this.pfas.findById(hospitalId, identifier);
      if (pfa) return pfa;
    }

    const result = await this.pfas.search({
      hospitalId,
      search: identifier,
      page: 0,
      size: 2,
      sortBy: "pfaNumber",
      sortDirection: "asc"
    });
    const exact = result.content.find((pfa) => pfa.pfaNumber === identifier);
    if (!exact) throw new NotFoundError("Patient financial account not found");
    return exact;
  }
}

function isUuid(value: string): boolean {
  return /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(value);
}

export const pendingChargesService = new PendingChargesService();
