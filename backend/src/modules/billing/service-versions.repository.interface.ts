import type { Prisma } from "@prisma/client";
import type { BillingServiceVersionSearchFilters } from "./service-versions.types";

export type BillingServiceVersionLookupRecord = Prisma.BillingServiceVersionGetPayload<{
  include: {
    service: {
      select: {
        id: true;
        serviceCode: true;
        serviceName: true;
        category: true;
        status: true;
      };
    };
  };
}>;

export interface BillingServiceVersionsRepository {
  search(input: BillingServiceVersionSearchFilters): Promise<{
    readonly content: readonly BillingServiceVersionLookupRecord[];
    readonly totalElements: number;
  }>;
}
