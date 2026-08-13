import { BillingApprovalStatus, BillingCatalogStatus, BillingSourceModule } from "@prisma/client";
import { LaboratoryChargeAdapter } from "../../src/modules/billing/charge-intake.adapters";
import { FinancialChargeIntakeService } from "../../src/modules/billing/charge-intake.service";
import type { ServiceVersionWithService } from "../../src/modules/billing/charge-sheets.repository.interface";
import { BusinessRuleError, ConflictError, NotFoundError } from "../../src/shared/errors/app-error";

const hospitalId = "11111111-1111-4111-8111-111111111111";
const patientId = "22222222-2222-4222-8222-222222222222";
const pfaId = "33333333-3333-4333-8333-333333333333";
const userId = "44444444-4444-4444-8444-444444444444";
const serviceVersionId = "55555555-5555-4555-8555-555555555555";
const departmentId = "66666666-6666-4666-8666-666666666666";

const context = { hospitalId, actorUserId: userId };

function serviceVersion(
  overrides: Partial<ServiceVersionWithService> = {}
): ServiceVersionWithService {
  return {
    id: serviceVersionId,
    serviceId: "77777777-7777-4777-8777-777777777777",
    versionNumber: 3,
    effectiveFrom: new Date("2026-08-01T00:00:00.000Z"),
    effectiveTo: null,
    price: "250.5" as never,
    unit: "each",
    approvalStatus: BillingApprovalStatus.APPROVED,
    pricingRuleId: null,
    discountRuleId: null,
    taxId: null,
    createdBy: userId,
    updatedBy: null,
    createdAt: new Date("2026-08-01T00:00:00.000Z"),
    updatedAt: new Date("2026-08-01T00:00:00.000Z"),
    version: 1,
    service: {
      id: "77777777-7777-4777-8777-777777777777",
      serviceCode: "LAB-CBC",
      serviceName: "Complete Blood Count",
      category: "LABORATORY",
      status: BillingCatalogStatus.ACTIVE
    },
    tax: {
      id: "88888888-8888-4888-8888-888888888888",
      taxCode: "GST-0",
      taxName: "GST Zero",
      rate: "0" as never
    },
    discountRule: null,
    ...overrides
  };
}

function serviceFixture(
  overrides: {
    readonly patient?: unknown;
    readonly pfa?: unknown;
    readonly department?: unknown;
    readonly serviceVersions?: readonly ServiceVersionWithService[];
    readonly billingCore?: { readonly create: jest.Mock };
  } = {}
) {
  const repository = {
    findServiceVersions: jest
      .fn()
      .mockResolvedValue(overrides.serviceVersions ?? [serviceVersion()])
  };
  const references = {
    patients: {
      findById: jest
        .fn()
        .mockResolvedValue("patient" in overrides ? overrides.patient : { id: patientId })
    },
    departments: {
      findById: jest
        .fn()
        .mockResolvedValue("department" in overrides ? overrides.department : { id: departmentId })
    },
    pfas: {
      findActiveByPatientId: jest
        .fn()
        .mockResolvedValue("pfa" in overrides ? overrides.pfa : { id: pfaId, status: "ACTIVE" })
    }
  };
  const billingCore = overrides.billingCore ?? { create: jest.fn() };
  const service = new FinancialChargeIntakeService(() => repository, references, billingCore);
  return { service, repository, references, billingCore };
}

describe("financial charge intake service", () => {
  it("validates a department charge event and returns immutable snapshot data without persistence", async () => {
    const { service, repository, references } = serviceFixture();

    const result = await service.validateIntake(context, {
      patientId,
      sourceModule: BillingSourceModule.LABORATORY,
      sourceDepartmentId: departmentId,
      sourceReference: "LAB-ORDER-1",
      items: [{ serviceVersionId, quantity: 2, sourceReference: "LAB-ITEM-1" }]
    });

    expect(references.patients.findById).toHaveBeenCalledWith(hospitalId, patientId);
    expect(references.pfas.findActiveByPatientId).toHaveBeenCalledWith(hospitalId, patientId);
    expect(references.departments.findById).toHaveBeenCalledWith(hospitalId, departmentId);
    expect(repository.findServiceVersions).toHaveBeenCalledWith(hospitalId, [serviceVersionId]);
    expect(result).toMatchObject({
      patientId,
      pfaId,
      sourceModule: BillingSourceModule.LABORATORY,
      sourceDepartmentId: departmentId,
      sourceReference: "LAB-ORDER-1",
      items: [
        {
          serviceVersionId,
          quantity: 2,
          unitPrice: 250.5,
          amount: 501,
          sourceReference: "LAB-ITEM-1",
          serviceSnapshot: {
            serviceCode: "LAB-CBC",
            serviceName: "Complete Blood Count",
            unitPrice: 250.5
          }
        }
      ]
    });
  });

  it("rejects invalid patient", async () => {
    const { service } = serviceFixture({ patient: null });

    await expect(
      service.validateIntake(context, {
        patientId,
        sourceModule: BillingSourceModule.LABORATORY,
        items: [{ serviceVersionId, quantity: 1 }]
      })
    ).rejects.toBeInstanceOf(NotFoundError);
  });

  it("rejects missing active PFA", async () => {
    const { service } = serviceFixture({ pfa: null });

    await expect(
      service.validateIntake(context, {
        patientId,
        sourceModule: BillingSourceModule.LABORATORY,
        items: [{ serviceVersionId, quantity: 1 }]
      })
    ).rejects.toBeInstanceOf(BusinessRuleError);
  });

  it("rejects duplicate service version items", async () => {
    const { service, repository } = serviceFixture();

    await expect(
      service.validateIntake(context, {
        patientId,
        sourceModule: BillingSourceModule.LABORATORY,
        items: [
          { serviceVersionId, quantity: 1 },
          { serviceVersionId, quantity: 1 }
        ]
      })
    ).rejects.toBeInstanceOf(ConflictError);
    expect(repository.findServiceVersions).not.toHaveBeenCalled();
  });

  it("rejects missing pricing snapshot", async () => {
    const { service } = serviceFixture({ serviceVersions: [] });

    await expect(
      service.validateIntake(context, {
        patientId,
        sourceModule: BillingSourceModule.LABORATORY,
        items: [{ serviceVersionId, quantity: 1 }]
      })
    ).rejects.toBeInstanceOf(NotFoundError);
  });

  it("rejects unapproved service pricing", async () => {
    const { service } = serviceFixture({
      serviceVersions: [serviceVersion({ approvalStatus: BillingApprovalStatus.PENDING })]
    });

    await expect(
      service.validateIntake(context, {
        patientId,
        sourceModule: BillingSourceModule.LABORATORY,
        items: [{ serviceVersionId, quantity: 1 }]
      })
    ).rejects.toBeInstanceOf(BusinessRuleError);
  });

  it("delegates validated charge events to the existing charge sheet billing core", async () => {
    const billingCore = {
      create: jest.fn().mockResolvedValue({
        id: "99999999-9999-4999-8999-999999999999",
        chargeSheetNumber: "CS2026000001"
      })
    };
    const { service } = serviceFixture({ billingCore });

    const result = await service.submitToBillingCore(context, {
      patientId,
      sourceModule: BillingSourceModule.LABORATORY,
      sourceDepartmentId: departmentId,
      sourceReference: "LAB-ORDER-1",
      items: [{ serviceVersionId, quantity: 2, sourceReference: "LAB-ITEM-1" }]
    });

    expect(result).toMatchObject({ chargeSheetNumber: "CS2026000001" });
    expect(billingCore.create).toHaveBeenCalledWith(context, {
      patientId,
      sourceDepartmentId: departmentId,
      sourceModule: BillingSourceModule.LABORATORY,
      sourceReference: "LAB-ORDER-1",
      items: [{ serviceVersionId, quantity: 2, sourceReference: "LAB-ITEM-1" }]
    });
  });

  it("does not delegate invalid hospital ownership to the billing core", async () => {
    const billingCore = { create: jest.fn() };
    const { service } = serviceFixture({ department: null, billingCore });

    await expect(
      service.submitToBillingCore(context, {
        patientId,
        sourceModule: BillingSourceModule.LABORATORY,
        sourceDepartmentId: departmentId,
        items: [{ serviceVersionId, quantity: 1 }]
      })
    ).rejects.toBeInstanceOf(NotFoundError);
    expect(billingCore.create).not.toHaveBeenCalled();
  });

  it("accepts supported laboratory department charge events", async () => {
    const adapter = new LaboratoryChargeAdapter();
    const input = {
      patientId,
      sourceModule: BillingSourceModule.LABORATORY,
      sourceReference: "LAB2026000001:ITEM:1:LAB",
      items: [{ serviceVersionId, quantity: 1, sourceReference: "LAB2026000001:ITEM:1:LAB" }]
    };

    expect(adapter.supports(input)).toBe(true);
    await expect(adapter.validate(context, input)).resolves.toBeUndefined();
    await expect(adapter.normalize(context, input)).resolves.toEqual(input);
  });

  it("rejects malformed laboratory department charge events", async () => {
    const adapter = new LaboratoryChargeAdapter();
    await expect(
      adapter.validate(context, {
        patientId,
        sourceModule: BillingSourceModule.LABORATORY,
        items: [{ serviceVersionId, quantity: 1 }]
      })
    ).rejects.toBeInstanceOf(BusinessRuleError);
  });
});
