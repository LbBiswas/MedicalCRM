import type { BillingSourceModule, ChargeSheetStatus } from "@prisma/client";

export interface ChargeSheetServiceContext {
  readonly hospitalId: string;
  readonly actorUserId: string;
}

export interface ChargeSheetSearchFilters {
  readonly hospitalId: string;
  readonly search?: string;
  readonly patientId?: string;
  readonly sourceModule?: BillingSourceModule;
  readonly status?: ChargeSheetStatus;
  readonly page: number;
  readonly size: number;
  readonly sortBy?: "createdAt" | "updatedAt" | "chargeSheetNumber";
  readonly sortDirection?: "asc" | "desc";
}
