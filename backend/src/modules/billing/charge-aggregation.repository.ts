import { ChargeSheetStatus } from "@prisma/client";
import { PrismaChargeSheetsRepository } from "./charge-sheets.repository";
import type { ChargeSheetsRepository } from "./charge-sheets.repository.interface";
import type {
  PendingChargeSearchInput,
  PendingChargeSheetReadRecord
} from "./charge-aggregation.types";

type ChargeSheetReadRepository = Pick<ChargeSheetsRepository, "search">;

export class EnterpriseChargeAggregationReadRepository {
  public constructor(
    private readonly chargeSheets: ChargeSheetReadRepository = new PrismaChargeSheetsRepository()
  ) {}

  public async searchPendingChargeSheets(input: PendingChargeSearchInput): Promise<{
    readonly content: readonly PendingChargeSheetReadRecord[];
    readonly totalElements: number;
  }> {
    const result = await this.chargeSheets.search({
      hospitalId: input.hospitalId,
      patientId: input.patientId,
      sourceModule: input.sourceModule,
      status: ChargeSheetStatus.POSTED,
      page: 0,
      size: Math.max(input.size, 100),
      sortBy: "createdAt",
      sortDirection: "desc"
    });

    return {
      content: result.content,
      totalElements: result.totalElements
    };
  }
}
