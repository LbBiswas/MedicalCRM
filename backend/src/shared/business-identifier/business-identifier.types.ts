export const BUSINESS_IDENTIFIER_TYPES = {
  PATIENT: "PATIENT",
  PATIENT_FINANCIAL_ACCOUNT: "PATIENT_FINANCIAL_ACCOUNT",
  RADIOLOGY_ORDER: "RADIOLOGY_ORDER",
  LAB_ORDER: "LAB_ORDER",
  VISIT: "VISIT",
  DOCTOR: "DOCTOR",
  DEPARTMENT: "DEPARTMENT",
  PAYMENT: "PAYMENT",
  RECEIPT: "RECEIPT",
  REFUND: "REFUND",
  INVOICE: "INVOICE"
} as const;

export type BusinessIdentifierType =
  (typeof BUSINESS_IDENTIFIER_TYPES)[keyof typeof BUSINESS_IDENTIFIER_TYPES];

export interface BusinessIdentifierResolutionInput {
  readonly hospitalId: string;
  readonly identifier: string;
  readonly expectedType: BusinessIdentifierType;
}

export interface BusinessIdentifierResolutionResult {
  readonly id: string;
  readonly identifier: string;
  readonly type: BusinessIdentifierType;
  readonly resolvedBy: "UUID" | "BUSINESS_IDENTIFIER";
}
