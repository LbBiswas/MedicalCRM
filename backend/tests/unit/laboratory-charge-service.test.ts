import { BillingSourceModule } from "@prisma/client";
import { LaboratoryChargeAutomationService } from "../../src/modules/laboratory/laboratory-charge.service";
import {
  LAB_ORDER_ITEM_STATUS,
  LAB_TEST_CATEGORY
} from "../../src/modules/laboratory/laboratory.constants";
import { BusinessRuleError } from "../../src/shared/errors/app-error";

const hospitalId = "11111111-1111-4111-8111-111111111111";
const patientId = "22222222-2222-4222-8222-222222222222";
const userId = "33333333-3333-4333-8333-333333333333";
const departmentId = "44444444-4444-4444-8444-444444444444";
const serviceVersionId = "55555555-5555-4555-8555-555555555555";

const context = {
  hospitalId,
  actorUserId: userId,
  requestId: "REQ-1",
  correlationId: "CORR-1"
};

function labOrderItem(overrides: Record<string, unknown> = {}) {
  return {
    id: "66666666-6666-4666-8666-666666666666",
    labOrderId: "77777777-7777-4777-8777-777777777777",
    labTestId: "88888888-8888-4888-8888-888888888888",
    lineNumber: 1,
    status: LAB_ORDER_ITEM_STATUS.SAMPLE_RECEIVED,
    priceSnapshot: "250" as never,
    testCodeSnapshot: "CBC",
    testNameSnapshot: "Complete Blood Count",
    categorySnapshot: LAB_TEST_CATEGORY.BLOOD,
    sampleRequired: true,
    sampleCollectedAt: new Date("2026-08-01T10:00:00.000Z"),
    sampleCollectedById: userId,
    sampleReceivedAt: new Date("2026-08-01T10:15:00.000Z"),
    sampleReceivedById: userId,
    testingStartedAt: null,
    completedAt: null,
    cancellationReason: null,
    cancelledAt: null,
    cancelledBy: null,
    updatedBy: userId,
    createdAt: new Date("2026-08-01T09:00:00.000Z"),
    updatedAt: new Date("2026-08-01T10:15:00.000Z"),
    version: 2,
    labOrder: {
      id: "77777777-7777-4777-8777-777777777777",
      hospitalId,
      patientId,
      orderNumber: "LAB2026000001",
      status: LAB_ORDER_ITEM_STATUS.SAMPLE_COLLECTED,
      deletedAt: null
    },
    labTest: {
      id: "88888888-8888-4888-8888-888888888888",
      testCode: "CBC",
      departmentId
    },
    ...overrides
  } as never;
}

function configuration(value: Record<string, unknown>) {
  return { configurationValue: value };
}

function fixture(
  input: {
    readonly existingCharge?: unknown;
    readonly configurations?: readonly unknown[];
    readonly approvedServiceVersion?: unknown;
  } = {}
) {
  const repository = {
    findPatientChargeBySourceReference: jest.fn().mockResolvedValue(input.existingCharge ?? null),
    findActiveBillingConfigurations: jest.fn().mockResolvedValue(
      input.configurations ?? [
        configuration({
          mappings: [
            {
              configurationKey: "CBC",
              hospitalId,
              departmentId,
              serviceVersionId,
              status: "ACTIVE"
            }
          ]
        })
      ]
    ),
    findApprovedBillingServiceVersion: jest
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
  const service = new LaboratoryChargeAutomationService(repository, chargeIntake);
  return { service, repository, chargeIntake };
}

describe("laboratory charge automation", () => {
  it("creates a laboratory charge through charge intake when an item reaches sample received", async () => {
    const { service, repository, chargeIntake } = fixture();

    const result = await service.provisionForSampleReceivedItem(context, labOrderItem());

    expect(repository.findPatientChargeBySourceReference).toHaveBeenCalledWith(
      hospitalId,
      "LAB2026000001:ITEM:1:LAB"
    );
    expect(repository.findApprovedBillingServiceVersion).toHaveBeenCalledWith(
      hospitalId,
      serviceVersionId
    );
    expect(chargeIntake.submitToBillingCore).toHaveBeenCalledWith(context, {
      patientId,
      sourceModule: BillingSourceModule.LABORATORY,
      sourceDepartmentId: departmentId,
      sourceReference: "LAB2026000001:ITEM:1:LAB",
      items: [{ serviceVersionId, quantity: 1, sourceReference: "LAB2026000001:ITEM:1:LAB" }]
    });
    expect(result).toMatchObject({
      status: "created",
      sourceReference: "LAB2026000001:ITEM:1:LAB",
      chargeSheetNumber: "CS2026000001"
    });
  });

  it("does not create duplicate laboratory charges for repeated sample received events", async () => {
    const { service, chargeIntake } = fixture({
      existingCharge: {
        id: "charge-id",
        chargeNumber: "CHG2026000001",
        sourceReference: "LAB2026000001:ITEM:1:LAB"
      }
    });

    const result = await service.provisionForSampleReceivedItem(context, labOrderItem());

    expect(chargeIntake.submitToBillingCore).not.toHaveBeenCalled();
    expect(result).toMatchObject({
      status: "existing",
      chargeNumber: "CHG2026000001"
    });
  });

  it("skips items that are not sample received", async () => {
    const { service, chargeIntake } = fixture();

    const result = await service.provisionForSampleReceivedItem(
      context,
      labOrderItem({ status: LAB_ORDER_ITEM_STATUS.SAMPLE_COLLECTED })
    );

    expect(result).toEqual({ status: "skipped" });
    expect(chargeIntake.submitToBillingCore).not.toHaveBeenCalled();
  });

  it("rejects missing laboratory mapping configuration", async () => {
    const { service, chargeIntake } = fixture({ configurations: [] });

    await expect(
      service.provisionForSampleReceivedItem(context, labOrderItem())
    ).rejects.toBeInstanceOf(BusinessRuleError);
    expect(chargeIntake.submitToBillingCore).not.toHaveBeenCalled();
  });

  it("rejects mappings pointing to inactive or unapproved service versions", async () => {
    const { service, chargeIntake } = fixture({ approvedServiceVersion: null });

    await expect(
      service.provisionForSampleReceivedItem(context, labOrderItem())
    ).rejects.toBeInstanceOf(BusinessRuleError);
    expect(chargeIntake.submitToBillingCore).not.toHaveBeenCalled();
  });
});
