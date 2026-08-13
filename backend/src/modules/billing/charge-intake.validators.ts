import { BillingSourceModule } from "@prisma/client";
import { BusinessRuleError, ConflictError } from "../../shared/errors/app-error";
import type { DepartmentChargeEvent, FinancialChargeIntakeContext } from "./charge-intake.types";

const SUPPORTED_SOURCE_MODULES = new Set<string>(Object.values(BillingSourceModule));

export function validateFinancialChargeIntakeContext(context: FinancialChargeIntakeContext): void {
  if (!context.hospitalId) throw new BusinessRuleError("Hospital context is required");
  if (!context.actorUserId) throw new BusinessRuleError("Actor context is required");
}

export function validateDepartmentChargeEvent(input: DepartmentChargeEvent): void {
  if (!input.patientId) throw new BusinessRuleError("Patient is required for charge intake");
  if (!SUPPORTED_SOURCE_MODULES.has(input.sourceModule)) {
    throw new BusinessRuleError("Supported charge source module is required");
  }
  if (input.items.length === 0) throw new BusinessRuleError("At least one charge item is required");

  const serviceVersionIds = new Set<string>();
  input.items.forEach((item) => {
    if (!item.serviceVersionId)
      throw new BusinessRuleError("Service version is required for charge intake");
    if (serviceVersionIds.has(item.serviceVersionId)) {
      throw new ConflictError("Duplicate charge intake items are not allowed");
    }
    serviceVersionIds.add(item.serviceVersionId);
    if (!Number.isFinite(item.quantity) || item.quantity <= 0) {
      throw new BusinessRuleError("Charge quantity must be greater than zero");
    }
  });
}
