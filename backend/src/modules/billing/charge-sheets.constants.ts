import { ChargeSheetStatus, PatientChargeStatus } from "@prisma/client";

export const CHARGE_SHEET_NUMBER_PREFIX = "CS";
export const PATIENT_CHARGE_NUMBER_PREFIX = "CHG";

export const CHARGE_SHEET_STATUS = {
  DRAFT: ChargeSheetStatus.DRAFT,
  SUBMITTED: ChargeSheetStatus.SUBMITTED,
  VERIFIED: ChargeSheetStatus.VERIFIED,
  POSTED: ChargeSheetStatus.POSTED,
  CANCELLED: ChargeSheetStatus.CANCELLED,
  ARCHIVED: ChargeSheetStatus.ARCHIVED
} as const;

export const PATIENT_CHARGE_STATUS = {
  DRAFT: PatientChargeStatus.DRAFT,
  SUBMITTED: PatientChargeStatus.SUBMITTED,
  VERIFIED: PatientChargeStatus.VERIFIED,
  POSTED: PatientChargeStatus.POSTED,
  CANCELLED: PatientChargeStatus.CANCELLED
} as const;
