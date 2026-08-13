import type { PfaStatus } from "@prisma/client";

export interface PatientFinancialAccountServiceContext {
  readonly actorUserId: string;
  readonly hospitalId: string;
  readonly requestId?: string;
  readonly correlationId?: string;
}

export interface PatientFinancialAccountSearchFilters {
  readonly hospitalId: string;
  readonly search?: string;
  readonly patientId?: string;
  readonly status?: PfaStatus;
  readonly page: number;
  readonly size: number;
  readonly sortBy?:
    "createdAt" | "updatedAt" | "pfaNumber" | "currentBalance" | "outstandingAmount";
  readonly sortDirection?: "asc" | "desc";
}
