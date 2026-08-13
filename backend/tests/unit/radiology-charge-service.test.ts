import { BillingSourceModule } from "@prisma/client";
import {
  RadiologyChargeAutomationService,
  radiologySourceReference
} from "../../src/modules/radiology/radiology-charge.service";
import { RADIOLOGY_ORDER_STATUS } from "../../src/modules/radiology/radiology.constants";
import { BusinessRuleError } from "../../src/shared/errors/app-error";

const hospitalId = "11111111-1111-4111-8111-111111111111";
const patientId = "22222222-2222-4222-8222-222222222222";
const userId = "33333333-3333-4333-8333-333333333333";
const departmentId = "44444444-4444-4444-8444-444444444444";
const serviceVersionId = "55555555-5555-4555-8555-555555555555";
const approvedAt = new Date("2026-08-10T10:15:00.000Z");

const context = {
  hospitalId,
  actorUserId: userId,
  requestId: "REQ-1",
  correlationId: "CORR-1"
};

function radiologyOrderItem(overrides: Record<string, unknown> = {}) {
  return {
    id: "66666666-6666-4666-8666-666666666666",
    radiologyOrderId: "77777777-7777-4777-8777-777777777777",
    radiologyTestId: null,
    radiologyServiceId: "88888888-8888-4888-8888-888888888888",
    lineNumber: 1,
    status: RADIOLOGY_ORDER_STATUS.RESULT_APPROVED,
    priceSnapshot: "3500" as never,
    testCodeSnapshot: "RSV2026000001",
    testNameSnapshot: "CT Brain",
    categorySnapshot: "CT",
    serviceNumberSnapshot: "RSV2026000001",
    serviceNameSnapshot: "CT Brain",
    serviceCategorySnapshot: "CT",
    clinicalDescriptionSnapshot: "Brain CT",
    preparationInstructionsSnapshot: null,
    estimatedDurationMinutesSnapshot: 20,
    modalitySnapshot: null,
    bodyPartSnapshot: null,
    imagingStartedAt: null,
    imagingCompletedAt: null,
    resultPendingAt: null,
    approvedAt,
    cancellationReason: null,
    cancelledAt: null,
    cancelledBy: null,
    rejectionReason: null,
    repeatReason: null,
    updatedBy: userId,
    createdAt: new Date("2026-08-10T09:00:00.000Z"),
    updatedAt: approvedAt,
    version: 3,
    radiologyOrder: {
      id: "77777777-7777-4777-8777-777777777777",
      hospitalId,
      patientId,
      departmentId,
      orderNumber: "RAD2026000013",
      status: RADIOLOGY_ORDER_STATUS.RESULT_APPROVED,
      version: 4,
      deletedAt: null
    },
    ...overrides
  } as never;
}

function fixture(
  input: {
    readonly existingCharge?: unknown;
    readonly configuration?: unknown;
    readonly approvedServiceVersion?: unknown;
  } = {}
) {
  const repository = {
    findPatientChargeBySourceReference: jest.fn().mockResolvedValue(input.existingCharge ?? null),
    findRadiologyBillingConfiguration: jest.fn().mockResolvedValue(
      "configuration" in input
        ? input.configuration
        : {
            configurationValue: {
              mappings: [
                {
                  configurationKey: "RSV2026000001",
                  radiologyServiceNumber: "RSV2026000001",
                  serviceVersionId,
                  status: "ACTIVE",
                  effectiveFrom: "2026-08-01"
                }
              ]
            }
          }
    ),
    findApprovedBillingServiceVersionAt: jest
      .fn()
      .mockResolvedValue(
        "approvedServiceVersion" in input ? input.approvedServiceVersion : { id: serviceVersionId }
      )
  };
  const chargeIntake = {
    submitToBillingCore: jest.fn().mockResolvedValue({
      id: "99999999-9999-4999-8999-999999999999",
      chargeSheetNumber: "CS2026000001"
    })
  };
  const service = new RadiologyChargeAutomationService(repository, chargeIntake);
  return { service, repository, chargeIntake };
}

describe("radiology charge automation", () => {
  it("creates a radiology charge through charge intake when a result is approved", async () => {
    const { service, repository, chargeIntake } = fixture();

    const result = await service.provisionForApprovedResultItem(
      context,
      radiologyOrderItem(),
      approvedAt
    );

    expect(repository.findPatientChargeBySourceReference).toHaveBeenCalledWith(
      hospitalId,
      "RAD2026000013:ITEM:1:RADIOLOGY"
    );
    expect(repository.findRadiologyBillingConfiguration).toHaveBeenCalledWith(
      hospitalId,
      approvedAt
    );
    expect(repository.findApprovedBillingServiceVersionAt).toHaveBeenCalledWith(
      hospitalId,
      serviceVersionId,
      approvedAt
    );
    expect(chargeIntake.submitToBillingCore).toHaveBeenCalledWith(context, {
      patientId,
      sourceModule: BillingSourceModule.RADIOLOGY,
      sourceDepartmentId: departmentId,
      sourceReference: "RAD2026000013:ITEM:1:RADIOLOGY",
      items: [{ serviceVersionId, quantity: 1, sourceReference: "RAD2026000013:ITEM:1:RADIOLOGY" }]
    });
    expect(result).toMatchObject({
      status: "created",
      sourceReference: "RAD2026000013:ITEM:1:RADIOLOGY",
      chargeSheetNumber: "CS2026000001"
    });
  });

  it("does not create duplicate radiology charges for repeated approvals", async () => {
    const { service, chargeIntake } = fixture({
      existingCharge: {
        id: "charge-id",
        chargeNumber: "CHG2026000001",
        sourceReference: "RAD2026000013:ITEM:1:RADIOLOGY"
      }
    });

    const result = await service.provisionForApprovedResultItem(
      context,
      radiologyOrderItem(),
      approvedAt
    );

    expect(chargeIntake.submitToBillingCore).not.toHaveBeenCalled();
    expect(result).toMatchObject({
      status: "existing",
      chargeNumber: "CHG2026000001"
    });
  });

  it("skips order items that are not result approved", async () => {
    const { service, chargeIntake } = fixture();

    const result = await service.provisionForApprovedResultItem(
      context,
      radiologyOrderItem({ status: RADIOLOGY_ORDER_STATUS.RESULT_PENDING }),
      approvedAt
    );

    expect(result).toEqual({ status: "skipped" });
    expect(chargeIntake.submitToBillingCore).not.toHaveBeenCalled();
  });

  it("uses the deterministic radiology source reference format", () => {
    expect(radiologySourceReference("RAD2026000013", 2)).toBe("RAD2026000013:ITEM:2:RADIOLOGY");
  });

  it("rejects missing radiology mapping configuration", async () => {
    const { service, chargeIntake } = fixture({ configuration: null });

    await expect(
      service.provisionForApprovedResultItem(context, radiologyOrderItem(), approvedAt)
    ).rejects.toBeInstanceOf(BusinessRuleError);
    expect(chargeIntake.submitToBillingCore).not.toHaveBeenCalled();
  });

  it("uses radiology-specific wording when service version mapping is missing", async () => {
    const { service, chargeIntake } = fixture({
      configuration: {
        configurationValue: {
          mappings: [
            {
              configurationKey: "RSV2026000999",
              serviceVersionId,
              status: "ACTIVE",
              effectiveFrom: "2026-08-01"
            }
          ]
        }
      }
    });

    await expect(
      service.provisionForApprovedResultItem(context, radiologyOrderItem(), approvedAt)
    ).rejects.toThrow("Radiology billing service version mapping is required");
    await expect(
      service.provisionForApprovedResultItem(context, radiologyOrderItem(), approvedAt)
    ).rejects.not.toThrow("Consultation service version mapping is required");
    expect(chargeIntake.submitToBillingCore).not.toHaveBeenCalled();
  });

  it("rejects mappings pointing to inactive, unapproved, or ineffective service versions", async () => {
    const { service, chargeIntake } = fixture({ approvedServiceVersion: null });

    await expect(
      service.provisionForApprovedResultItem(context, radiologyOrderItem(), approvedAt)
    ).rejects.toBeInstanceOf(BusinessRuleError);
    expect(chargeIntake.submitToBillingCore).not.toHaveBeenCalled();
  });

  it("keeps simultaneous approval charge attempts duplicate-safe through the radiology source reference", async () => {
    const repository = {
      findPatientChargeBySourceReference: jest
        .fn()
        .mockResolvedValueOnce(null)
        .mockResolvedValueOnce({
          id: "charge-id",
          chargeNumber: "CHG2026000001",
          sourceReference: "RAD2026000013:ITEM:1:RADIOLOGY"
        }),
      findRadiologyBillingConfiguration: jest.fn().mockResolvedValue({
        configurationValue: {
          mappings: [
            {
              configurationKey: "RSV2026000001",
              serviceVersionId,
              status: "ACTIVE",
              effectiveFrom: "2026-08-01"
            }
          ]
        }
      }),
      findApprovedBillingServiceVersionAt: jest.fn().mockResolvedValue({ id: serviceVersionId })
    };
    const chargeIntake = {
      submitToBillingCore: jest.fn().mockResolvedValue({
        id: "99999999-9999-4999-8999-999999999999",
        chargeSheetNumber: "CS2026000001"
      })
    };
    const service = new RadiologyChargeAutomationService(repository, chargeIntake);

    const results = await Promise.all([
      service.provisionForApprovedResultItem(context, radiologyOrderItem(), approvedAt),
      service.provisionForApprovedResultItem(context, radiologyOrderItem(), approvedAt)
    ]);

    expect(results).toEqual([
      {
        status: "created",
        sourceReference: "RAD2026000013:ITEM:1:RADIOLOGY",
        chargeSheetNumber: "CS2026000001"
      },
      {
        status: "existing",
        sourceReference: "RAD2026000013:ITEM:1:RADIOLOGY",
        chargeNumber: "CHG2026000001"
      }
    ]);
    expect(chargeIntake.submitToBillingCore).toHaveBeenCalledTimes(1);
    expect(repository.findPatientChargeBySourceReference).toHaveBeenCalledTimes(2);
  });
});
