import type { PrismaClient } from "@prisma/client";
import { prisma } from "../../database/prisma";
import { BusinessRuleError, NotFoundError, ValidationError } from "../errors/app-error";
import {
  BUSINESS_IDENTIFIER_TYPES,
  type BusinessIdentifierResolutionInput,
  type BusinessIdentifierResolutionResult,
  type BusinessIdentifierType
} from "./business-identifier.types";

const UUID_PATTERN = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;
const BUSINESS_IDENTIFIER_PATTERN = /^[A-Za-z]{2,5}[A-Za-z0-9-]{1,55}$/;

const TYPE_PREFIXES: Record<BusinessIdentifierType, readonly string[]> = {
  [BUSINESS_IDENTIFIER_TYPES.PATIENT]: ["PAT"],
  [BUSINESS_IDENTIFIER_TYPES.PATIENT_FINANCIAL_ACCOUNT]: ["PFA"],
  [BUSINESS_IDENTIFIER_TYPES.RADIOLOGY_ORDER]: ["RAD"],
  [BUSINESS_IDENTIFIER_TYPES.LAB_ORDER]: ["LAB"],
  [BUSINESS_IDENTIFIER_TYPES.VISIT]: ["APT", "VIS"],
  [BUSINESS_IDENTIFIER_TYPES.DOCTOR]: ["DOC", "DR"],
  [BUSINESS_IDENTIFIER_TYPES.DEPARTMENT]: ["DEPT", "DEP"],
  [BUSINESS_IDENTIFIER_TYPES.PAYMENT]: ["PAY"],
  [BUSINESS_IDENTIFIER_TYPES.RECEIPT]: ["RCT", "REC"],
  [BUSINESS_IDENTIFIER_TYPES.REFUND]: ["RFD"],
  [BUSINESS_IDENTIFIER_TYPES.INVOICE]: ["INV"]
};

type IdentifierRecord = {
  readonly id: string;
  readonly status?: string;
  readonly active?: boolean;
};

export class BusinessIdentifierResolver {
  public constructor(private readonly client: PrismaClient = prisma) {}

  public async resolve(
    input: BusinessIdentifierResolutionInput
  ): Promise<BusinessIdentifierResolutionResult> {
    const identifier = this.normalizeIdentifier(input.identifier);
    const resolvedBy = UUID_PATTERN.test(identifier) ? "UUID" : "BUSINESS_IDENTIFIER";
    if (resolvedBy === "BUSINESS_IDENTIFIER")
      this.assertExpectedPrefix(identifier, input.expectedType);

    const record = await this.findRecord(
      input.hospitalId,
      identifier,
      input.expectedType,
      resolvedBy
    );
    if (!record) throw new NotFoundError(`${this.toDisplayName(input.expectedType)} not found`);
    this.assertRecordActive(record, input.expectedType);

    return {
      id: record.id,
      identifier,
      type: input.expectedType,
      resolvedBy
    };
  }

  public resolvePatientId(
    hospitalId: string,
    identifier: string
  ): Promise<BusinessIdentifierResolutionResult> {
    return this.resolve({
      hospitalId,
      identifier,
      expectedType: BUSINESS_IDENTIFIER_TYPES.PATIENT
    });
  }

  public resolvePfaId(
    hospitalId: string,
    identifier: string
  ): Promise<BusinessIdentifierResolutionResult> {
    return this.resolve({
      hospitalId,
      identifier,
      expectedType: BUSINESS_IDENTIFIER_TYPES.PATIENT_FINANCIAL_ACCOUNT
    });
  }

  public resolveRadiologyOrderId(
    hospitalId: string,
    identifier: string
  ): Promise<BusinessIdentifierResolutionResult> {
    return this.resolve({
      hospitalId,
      identifier,
      expectedType: BUSINESS_IDENTIFIER_TYPES.RADIOLOGY_ORDER
    });
  }

  public resolveLabOrderId(
    hospitalId: string,
    identifier: string
  ): Promise<BusinessIdentifierResolutionResult> {
    return this.resolve({
      hospitalId,
      identifier,
      expectedType: BUSINESS_IDENTIFIER_TYPES.LAB_ORDER
    });
  }

  public resolveAppointmentId(
    hospitalId: string,
    identifier: string
  ): Promise<BusinessIdentifierResolutionResult> {
    return this.resolve({ hospitalId, identifier, expectedType: BUSINESS_IDENTIFIER_TYPES.VISIT });
  }

  private normalizeIdentifier(identifier: string): string {
    const normalized = identifier.trim();
    if (!normalized) {
      throw new ValidationError("Business identifier is required", [
        { field: "identifier", message: "Business identifier is required" }
      ]);
    }
    if (normalized.length > 60) {
      throw new ValidationError("Business identifier is too long", [
        { field: "identifier", message: "Business identifier must be 60 characters or fewer" }
      ]);
    }
    if (!UUID_PATTERN.test(normalized) && !BUSINESS_IDENTIFIER_PATTERN.test(normalized)) {
      throw new ValidationError("Malformed business identifier", [
        { field: "identifier", message: "Use a valid business identifier such as PAT20260010" }
      ]);
    }
    return normalized;
  }

  private assertExpectedPrefix(identifier: string, expectedType: BusinessIdentifierType): void {
    const allowedPrefixes = TYPE_PREFIXES[expectedType];
    const normalized = identifier.toUpperCase();
    if (!allowedPrefixes.some((prefix) => normalized.startsWith(prefix))) {
      throw new ValidationError(
        "Business identifier prefix does not match the requested resource",
        [
          {
            field: "identifier",
            message: `Expected ${this.toDisplayName(expectedType)} identifier prefix: ${allowedPrefixes.join(" or ")}`
          }
        ]
      );
    }
  }

  private async findRecord(
    hospitalId: string,
    identifier: string,
    expectedType: BusinessIdentifierType,
    resolvedBy: "UUID" | "BUSINESS_IDENTIFIER"
  ): Promise<IdentifierRecord | null> {
    switch (expectedType) {
      case BUSINESS_IDENTIFIER_TYPES.PATIENT:
        return this.client.patient.findFirst({
          where:
            resolvedBy === "UUID"
              ? { id: identifier, hospitalId, deletedAt: null }
              : { patientId: identifier, hospitalId, deletedAt: null },
          select: { id: true, status: true }
        });
      case BUSINESS_IDENTIFIER_TYPES.PATIENT_FINANCIAL_ACCOUNT:
        return this.client.patientFinancialAccount.findFirst({
          where:
            resolvedBy === "UUID"
              ? { id: identifier, hospitalId, deletedAt: null }
              : { pfaNumber: identifier, hospitalId, deletedAt: null },
          select: { id: true, status: true }
        });
      case BUSINESS_IDENTIFIER_TYPES.RADIOLOGY_ORDER:
        return this.client.radiologyOrder.findFirst({
          where:
            resolvedBy === "UUID"
              ? { id: identifier, hospitalId, deletedAt: null }
              : { orderNumber: identifier, hospitalId, deletedAt: null },
          select: { id: true, status: true }
        });
      case BUSINESS_IDENTIFIER_TYPES.LAB_ORDER:
        return this.client.labOrder.findFirst({
          where:
            resolvedBy === "UUID"
              ? { id: identifier, hospitalId, deletedAt: null }
              : { orderNumber: identifier, hospitalId, deletedAt: null },
          select: { id: true, status: true }
        });
      case BUSINESS_IDENTIFIER_TYPES.VISIT:
        return this.client.appointment.findFirst({
          where:
            resolvedBy === "UUID"
              ? { id: identifier, hospitalId, deletedAt: null }
              : { appointmentNumber: identifier, hospitalId, deletedAt: null },
          select: { id: true, status: true }
        });
      case BUSINESS_IDENTIFIER_TYPES.DOCTOR:
        return this.client.doctorProfile.findFirst({
          where:
            resolvedBy === "UUID"
              ? { id: identifier, hospitalId, deletedAt: null }
              : { doctorCode: identifier, hospitalId, deletedAt: null },
          select: { id: true, active: true }
        });
      case BUSINESS_IDENTIFIER_TYPES.DEPARTMENT:
        return this.client.department.findFirst({
          where:
            resolvedBy === "UUID"
              ? { id: identifier, hospitalId, deletedAt: null }
              : { deptCode: identifier, hospitalId, deletedAt: null },
          select: { id: true, active: true }
        });
      case BUSINESS_IDENTIFIER_TYPES.PAYMENT:
        return this.client.payment.findFirst({
          where:
            resolvedBy === "UUID"
              ? { id: identifier, hospitalId }
              : { paymentNumber: identifier, hospitalId },
          select: { id: true, status: true }
        });
      case BUSINESS_IDENTIFIER_TYPES.RECEIPT:
        return this.client.receipt.findFirst({
          where:
            resolvedBy === "UUID"
              ? { id: identifier, hospitalId }
              : { receiptNumber: identifier, hospitalId },
          select: { id: true, status: true }
        });
      case BUSINESS_IDENTIFIER_TYPES.REFUND:
        return this.client.refund.findFirst({
          where:
            resolvedBy === "UUID"
              ? { id: identifier, hospitalId }
              : { refundNumber: identifier, hospitalId },
          select: { id: true, status: true }
        });
      case BUSINESS_IDENTIFIER_TYPES.INVOICE:
        return this.client.invoice.findFirst({
          where:
            resolvedBy === "UUID"
              ? { id: identifier, hospitalId, deletedAt: null }
              : { invoiceNumber: identifier, hospitalId, deletedAt: null },
          select: { id: true, status: true }
        });
      default:
        throw new BusinessRuleError("Unsupported business identifier type");
    }
  }

  private assertRecordActive(record: IdentifierRecord, expectedType: BusinessIdentifierType): void {
    if (record.active === false)
      throw new BusinessRuleError(`${this.toDisplayName(expectedType)} is inactive`);
    if (
      expectedType === BUSINESS_IDENTIFIER_TYPES.PATIENT &&
      record.status &&
      record.status.toLowerCase() !== "active"
    ) {
      throw new BusinessRuleError("Patient is not active");
    }
    if (
      expectedType === BUSINESS_IDENTIFIER_TYPES.PATIENT_FINANCIAL_ACCOUNT &&
      record.status &&
      record.status.toUpperCase() !== "ACTIVE"
    ) {
      throw new BusinessRuleError("Patient financial account is not active");
    }
  }

  private toDisplayName(type: BusinessIdentifierType): string {
    return type
      .toLowerCase()
      .split("_")
      .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
      .join(" ");
  }
}
