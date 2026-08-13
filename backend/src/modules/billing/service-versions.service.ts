import { BillingApprovalStatus, BillingCatalogStatus } from "@prisma/client";
import { BusinessRuleError } from "../../shared/errors/app-error";
import { createPaginatedDto } from "../../shared/utils/pagination";
import type {
  PaginatedBillingServiceVersionsDto,
  SearchBillingServiceVersionsDto
} from "./service-versions.dto";
import { mapBillingServiceVersion } from "./service-versions.mapper";
import { PrismaBillingServiceVersionsRepository } from "./service-versions.repository";
import type { BillingServiceVersionsRepository } from "./service-versions.repository.interface";
import type { BillingServiceVersionServiceContext } from "./service-versions.types";

type RepositoryFactory = () => BillingServiceVersionsRepository;

export class BillingServiceVersionsService {
  public constructor(
    private readonly repositoryFactory: RepositoryFactory = () =>
      new PrismaBillingServiceVersionsRepository()
  ) {}

  public async search(
    context: BillingServiceVersionServiceContext,
    input: SearchBillingServiceVersionsDto
  ): Promise<PaginatedBillingServiceVersionsDto> {
    this.ensureHospitalContext(context);
    const result = await this.repositoryFactory().search({
      hospitalId: context.hospitalId,
      search: input.search,
      serviceName: input.serviceName,
      serviceCode: input.serviceCode,
      category: input.category,
      approvalStatus: BillingApprovalStatus.APPROVED,
      status: BillingCatalogStatus.ACTIVE,
      page: input.page,
      size: input.size,
      sortBy: input.sortBy ?? "serviceName",
      sortDirection: input.sortDirection ?? "asc"
    });

    return createPaginatedDto(
      result.content.map(mapBillingServiceVersion),
      input.page,
      input.size,
      result.totalElements
    );
  }

  private ensureHospitalContext(context: BillingServiceVersionServiceContext): void {
    if (!context.hospitalId) throw new BusinessRuleError("Hospital context is required");
  }
}

export const billingServiceVersionsService = new BillingServiceVersionsService();
