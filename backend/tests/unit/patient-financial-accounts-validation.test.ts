import {
  assertNoDuplicatePatientFinancialAccount,
  assertPatientFinancialAccountActorContext,
  assertPatientFinancialAccountExpectedVersion,
  assertPatientFinancialAccountHospitalContext,
  assertPatientFinancialAccountLifecycleTransition,
  assertPatientFinancialAccountOwnership,
  assertPatientFinancialAccountTenantContext,
  createPatientFinancialAccountSchema,
  mapPatientFinancialAccountValidationError,
  pfaServiceContextSchema,
  searchPatientFinancialAccountsSchema,
  updatePatientFinancialAccountStatusSchema,
  validatePatientFinancialAccountRequest
} from "../../src/modules/billing/patient-financial-accounts.validators";
import { BusinessRuleError, ConflictError } from "../../src/shared/errors/app-error";

describe("patient financial account validation", () => {
  it("rejects client supplied generated and audit fields on create", () => {
    const result = createPatientFinancialAccountSchema.safeParse({
      patientId: "22222222-2222-4222-8222-222222222222",
      pfaNumber: "PFA2026000001",
      currentBalance: 999,
      createdBy: "33333333-3333-4333-8333-333333333333"
    });

    expect(result.success).toBe(false);
  });

  it("validates service context shape", () => {
    const result = pfaServiceContextSchema.parse({
      actorUserId: "11111111-1111-4111-8111-111111111111",
      hospitalId: "22222222-2222-4222-8222-222222222222",
      tenantId: "33333333-3333-4333-8333-333333333333"
    });

    expect(result).toMatchObject({
      actorUserId: "11111111-1111-4111-8111-111111111111",
      hospitalId: "22222222-2222-4222-8222-222222222222",
      tenantId: "33333333-3333-4333-8333-333333333333"
    });
  });

  it("normalizes search defaults", () => {
    const result = searchPatientFinancialAccountsSchema.parse({});

    expect(result).toMatchObject({
      page: 0,
      size: 20,
      sortBy: "createdAt",
      sortDirection: "desc"
    });
  });

  it("requires optimistic locking for status update", () => {
    const result = updatePatientFinancialAccountStatusSchema.safeParse({ status: "ON_HOLD" });

    expect(result.success).toBe(false);
  });

  it("maps zod validation details for error responses", () => {
    const result = createPatientFinancialAccountSchema.safeParse({ patientId: "not-a-uuid" });

    expect(result.success).toBe(false);
    if (!result.success) {
      expect(mapPatientFinancialAccountValidationError(result.error)).toEqual([
        {
          field: "patientId",
          message: "Invalid uuid"
        }
      ]);
    }
  });

  it("throws business validation for invalid request payloads", () => {
    expect(() =>
      validatePatientFinancialAccountRequest(createPatientFinancialAccountSchema, {
        patientId: "not-a-uuid"
      })
    ).toThrow(BusinessRuleError);
  });

  it("requires hospital, tenant, and actor context", () => {
    expect(() => {
      assertPatientFinancialAccountHospitalContext({ hospitalId: "" });
    }).toThrow(BusinessRuleError);
    expect(() => {
      assertPatientFinancialAccountTenantContext({ tenantId: "" });
    }).toThrow(BusinessRuleError);
    expect(() => {
      assertPatientFinancialAccountActorContext({ actorUserId: "" });
    }).toThrow(BusinessRuleError);
  });

  it("rejects mismatched hospital ownership", () => {
    expect(() => {
      assertPatientFinancialAccountOwnership(
        { hospitalId: "11111111-1111-4111-8111-111111111111" },
        { hospitalId: "22222222-2222-4222-8222-222222222222" }
      );
    }).toThrow(BusinessRuleError);
  });

  it("rejects duplicate active patient financial accounts", () => {
    expect(() => {
      assertNoDuplicatePatientFinancialAccount({
        id: "11111111-1111-4111-8111-111111111111",
        hospitalId: "22222222-2222-4222-8222-222222222222",
        patientId: "33333333-3333-4333-8333-333333333333",
        deletedAt: null
      });
    }).toThrow(ConflictError);
  });

  it("allows soft-deleted duplicate candidates", () => {
    expect(() => {
      assertNoDuplicatePatientFinancialAccount({
        id: "11111111-1111-4111-8111-111111111111",
        hospitalId: "22222222-2222-4222-8222-222222222222",
        patientId: "33333333-3333-4333-8333-333333333333",
        deletedAt: new Date("2026-01-01T00:00:00.000Z")
      });
    }).not.toThrow();
  });

  it("rejects stale expected versions", () => {
    expect(() => {
      assertPatientFinancialAccountExpectedVersion({ status: "ACTIVE", version: 2 }, 1);
    }).toThrow(ConflictError);
  });

  it("allows approved lifecycle transitions", () => {
    expect(() => {
      assertPatientFinancialAccountLifecycleTransition("ACTIVE", "ON_HOLD");
    }).not.toThrow();
    expect(() => {
      assertPatientFinancialAccountLifecycleTransition("ON_HOLD", "ACTIVE");
    }).not.toThrow();
    expect(() => {
      assertPatientFinancialAccountLifecycleTransition("ACTIVE", "CLOSED");
    }).not.toThrow();
  });

  it("rejects invalid lifecycle transitions", () => {
    expect(() => {
      assertPatientFinancialAccountLifecycleTransition("CLOSED", "ACTIVE");
    }).toThrow(ConflictError);
  });
});
