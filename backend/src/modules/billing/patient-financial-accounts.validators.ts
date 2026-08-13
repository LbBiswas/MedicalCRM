import { PfaStatus } from "@prisma/client";
import { z } from "zod";
import { BusinessRuleError, ConflictError } from "../../shared/errors/app-error";
import type { ApiErrorDetail } from "../../shared/types/api-response";
import { PFA_STATUS_TRANSITIONS } from "./patient-financial-accounts.constants";

export interface PatientFinancialAccountValidationContext {
  readonly actorUserId?: string | null;
  readonly hospitalId?: string | null;
  readonly tenantId?: string | null;
}

export interface PatientFinancialAccountLifecycleState {
  readonly status: PfaStatus;
  readonly version: number;
}

export interface PatientFinancialAccountDuplicateCandidate {
  readonly id: string;
  readonly hospitalId: string;
  readonly patientId: string;
  readonly deletedAt?: Date | null;
}

export const pfaIdParamsSchema = z.object({ id: z.string().uuid() }).strict();
export const pfaPatientIdParamsSchema = z.object({ patientId: z.string().uuid() }).strict();

export const pfaServiceContextSchema = z
  .object({
    actorUserId: z.string().uuid(),
    hospitalId: z.string().uuid(),
    tenantId: z.string().uuid().optional()
  })
  .strict();

export const createPatientFinancialAccountSchema = z
  .object({
    patientId: z.string().uuid()
  })
  .strict();

export const searchPatientFinancialAccountsSchema = z
  .object({
    search: z.string().trim().min(1).max(120).optional(),
    patientId: z.string().uuid().optional(),
    status: z.nativeEnum(PfaStatus).optional(),
    page: z.number().int().min(0).default(0),
    size: z.number().int().min(1).max(100).default(20),
    sortBy: z
      .enum(["createdAt", "updatedAt", "pfaNumber", "currentBalance", "outstandingAmount"])
      .default("createdAt"),
    sortDirection: z.enum(["asc", "desc"]).default("desc")
  })
  .strict();

export const updatePatientFinancialAccountStatusSchema = z
  .object({
    status: z.nativeEnum(PfaStatus),
    expectedVersion: z.number().int().min(1)
  })
  .strict();

export function mapPatientFinancialAccountValidationError(
  error: z.ZodError
): readonly ApiErrorDetail[] {
  return error.issues.map((issue) => ({
    field: issue.path.join("."),
    message: issue.message
  }));
}

export function validatePatientFinancialAccountRequest<TInput>(
  schema: z.ZodType<TInput>,
  value: unknown
): TInput {
  const result = schema.safeParse(value);
  if (!result.success) {
    throw new BusinessRuleError("Invalid patient financial account request");
  }

  return result.data;
}

export function assertPatientFinancialAccountHospitalContext(
  context: PatientFinancialAccountValidationContext
): void {
  if (!context.hospitalId) throw new BusinessRuleError("Hospital context is required");
}

export function assertPatientFinancialAccountTenantContext(
  context: PatientFinancialAccountValidationContext
): void {
  if (!context.tenantId) throw new BusinessRuleError("Tenant context is required");
}

export function assertPatientFinancialAccountActorContext(
  context: PatientFinancialAccountValidationContext
): void {
  if (!context.actorUserId) throw new BusinessRuleError("Actor context is required");
}

export function assertPatientFinancialAccountOwnership(
  account: Pick<PatientFinancialAccountDuplicateCandidate, "hospitalId">,
  context: PatientFinancialAccountValidationContext
): void {
  assertPatientFinancialAccountHospitalContext(context);
  if (account.hospitalId !== context.hospitalId) {
    throw new BusinessRuleError("Patient financial account hospital context mismatch");
  }
}

export function assertNoDuplicatePatientFinancialAccount(
  existing: PatientFinancialAccountDuplicateCandidate | null | undefined
): void {
  if (existing && !existing.deletedAt) {
    throw new ConflictError("Patient financial account already exists");
  }
}

export function assertPatientFinancialAccountExpectedVersion(
  account: PatientFinancialAccountLifecycleState,
  expectedVersion: number
): void {
  if (account.version !== expectedVersion) throw new ConflictError("PFA version conflict");
}

export function assertPatientFinancialAccountLifecycleTransition(
  current: PfaStatus,
  next: PfaStatus
): void {
  if (current === next) return;

  const allowed = PFA_STATUS_TRANSITIONS[current];
  if (!allowed.includes(next as never)) {
    throw new ConflictError("Invalid PFA status transition");
  }
}

export type CreatePatientFinancialAccountInput = z.infer<
  typeof createPatientFinancialAccountSchema
>;
export type SearchPatientFinancialAccountsInput = z.infer<
  typeof searchPatientFinancialAccountsSchema
>;
export type UpdatePatientFinancialAccountStatusInput = z.infer<
  typeof updatePatientFinancialAccountStatusSchema
>;
export type PatientFinancialAccountServiceContextInput = z.infer<typeof pfaServiceContextSchema>;
