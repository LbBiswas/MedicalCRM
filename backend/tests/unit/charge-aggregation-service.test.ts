import { BillingSourceModule, ChargeSheetStatus, PatientChargeStatus } from "@prisma/client";
import { EnterpriseChargeAggregationService } from "../../src/modules/billing/charge-aggregation.service";
import type {
  PendingChargeSourceNavigationReadModel,
  PendingChargeSearchInput,
  PendingChargeSheetReadRecord
} from "../../src/modules/billing/charge-aggregation.types";
import { BusinessRuleError } from "../../src/shared/errors/app-error";

const hospitalId = "11111111-1111-4111-8111-111111111111";
const patientId = "22222222-2222-4222-8222-222222222222";
const pfaId = "33333333-3333-4333-8333-333333333333";
const departmentId = "44444444-4444-4444-8444-444444444444";
const radiologySourceReference = "RAD2026000023:ITEM:1:RADIOLOGY";

const baseInput: PendingChargeSearchInput = {
  hospitalId,
  page: 0,
  size: 20
};

function chargeSheet(
  overrides: Partial<PendingChargeSheetReadRecord> = {}
): PendingChargeSheetReadRecord {
  return {
    chargeSheetNumber: "CS2026000001",
    sourceDepartmentId: departmentId,
    sourceModule: BillingSourceModule.LABORATORY,
    sourceReference: "LAB-ORDER-1",
    status: ChargeSheetStatus.POSTED,
    patient: {
      id: patientId,
      patientId: "PAT2026000001",
      firstName: "Ani",
      lastName: "Test",
      phone: "9999999999",
      dateOfBirth: new Date("2000-01-01T00:00:00.000Z"),
      genderCode: "FEMALE",
      status: "active"
    },
    charges: [
      {
        chargeNumber: "CHG2026000002",
        sourceReference: radiologySourceReference,
        serviceSnapshot: {
          serviceCode: "XRAY-CHEST",
          serviceName: "Chest X-Ray",
          category: "RADIOLOGY",
          versionNumber: 2,
          pricingPolicyVersion: 7,
          price: 400,
          tax: { taxCode: "GST-0", rate: 0 },
          discountRule: null
        },
        quantity: "1",
        amount: "400",
        status: PatientChargeStatus.POSTED,
        postingStatus: "POSTED",
        invoiceCoverageStatus: "NOT_INVOICED",
        createdAt: new Date("2026-08-01T10:00:00.000Z")
      },
      {
        chargeNumber: "CHG2026000001",
        sourceReference: "LAB2026000001:ITEM:1:LABORATORY",
        serviceSnapshot: {
          serviceCode: "LAB-CBC",
          serviceName: "Complete Blood Count",
          category: "LABORATORY",
          versionNumber: 1,
          price: 250,
          tax: null,
          discountRule: { ruleCode: "DISC-0" }
        },
        quantity: "2",
        amount: "500",
        status: PatientChargeStatus.POSTED,
        postingStatus: "POSTED",
        invoiceCoverageStatus: "NOT_INVOICED",
        createdAt: new Date("2026-08-01T09:00:00.000Z")
      }
    ],
    ...overrides
  };
}

function serviceFixture(records: readonly PendingChargeSheetReadRecord[] = [chargeSheet()]) {
  const sourceNavigation = new Map<string, PendingChargeSourceNavigationReadModel>([
    [
      `RADIOLOGY:${radiologySourceReference}`,
      {
        sourceModule: BillingSourceModule.RADIOLOGY,
        sourceReference: radiologySourceReference,
        sourceBusinessIdentifier: "RAD2026000023",
        sourceLineNumber: 1,
        sourceServiceIdentifier: "RSV2026000005",
        sourceDisplayName: "MRI Brain",
        targetRoute: "/radiology/orders/RAD2026000023",
        requiredPermission: "radiology.orders.read"
      }
    ]
  ]);
  const readRepository = {
    searchPendingChargeSheets: jest.fn().mockResolvedValue({
      content: records,
      totalElements: records.length
    })
  };
  const pfas = {
    findByPatientId: jest.fn().mockResolvedValue({
      id: pfaId,
      pfaNumber: "PFA2026000001",
      status: "ACTIVE"
    })
  };
  const sourceResolver = {
    resolve: jest.fn().mockResolvedValue(sourceNavigation)
  };
  const service = new EnterpriseChargeAggregationService(readRepository, pfas, sourceResolver);
  return { service, readRepository, pfas, sourceResolver };
}

describe("enterprise charge aggregation service", () => {
  it("maps PatientCharge records into a UUID-safe pending charge read model", async () => {
    const { service } = serviceFixture();

    const result = await service.searchPendingCharges({
      ...baseInput,
      sortBy: "chargeNumber",
      sortDirection: "asc"
    });

    expect(result.content).toHaveLength(2);
    expect(result.content[0]).toMatchObject({
      businessIdentifier: "CHG2026000001",
      chargeNumber: "CHG2026000001",
      patient: {
        patientNumber: "PAT2026000001",
        displayName: "Ani Test",
        dateOfBirth: "2000-01-01T00:00:00.000Z",
        genderCode: "FEMALE",
        status: "active"
      },
      pfa: { pfaNumber: "PFA2026000001", status: "ACTIVE" },
      department: "Laboratory",
      serviceName: "Complete Blood Count",
      serviceVersion: 1,
      quantity: 2,
      unitPriceSnapshot: 250,
      netAmount: 500,
      financialStatus: "NOT_INVOICED"
    });
    expect(result.content[0]?.chargeSheetNumber).toBe("CS2026000001");
    expect(JSON.stringify(result.content)).not.toContain(patientId);
    expect(JSON.stringify(result.content)).not.toContain(pfaId);
    expect(JSON.stringify(result.content)).not.toContain(departmentId);
  });

  it("adds generic source navigation metadata for radiology without exposing UUIDs", async () => {
    const { service } = serviceFixture([
      chargeSheet({
        sourceModule: BillingSourceModule.RADIOLOGY,
        sourceReference: "RAD2026000023"
      })
    ]);

    const result = await service.searchPendingCharges({
      ...baseInput,
      sourceModule: BillingSourceModule.RADIOLOGY,
      sortBy: "amount",
      sortDirection: "asc"
    });

    const radiologyCharge = result.content.find(
      (charge) => charge.chargeNumber === "CHG2026000002"
    );
    expect(radiologyCharge).toMatchObject({
      chargeSheetNumber: "CS2026000001",
      sourceModule: BillingSourceModule.RADIOLOGY,
      sourceReference: radiologySourceReference,
      sourceNavigation: {
        sourceModule: BillingSourceModule.RADIOLOGY,
        sourceReference: radiologySourceReference,
        sourceBusinessIdentifier: "RAD2026000023",
        sourceLineNumber: 1,
        sourceServiceIdentifier: "RSV2026000005",
        sourceDisplayName: "MRI Brain",
        targetRoute: "/radiology/orders/RAD2026000023",
        requiredPermission: "radiology.orders.read"
      }
    });
    expect(JSON.stringify(radiologyCharge)).not.toContain(patientId);
  });

  it("keeps financial charges visible when source navigation cannot be resolved", async () => {
    const { service, sourceResolver } = serviceFixture();
    sourceResolver.resolve.mockResolvedValue(new Map());

    const result = await service.searchPendingCharges(baseInput);

    expect(result.content).toHaveLength(2);
    expect(result.content[0]?.sourceNavigation).toBeNull();
  });

  it("supports grouping and summary from authoritative charge amounts", async () => {
    const { service } = serviceFixture();

    const result = await service.searchPendingCharges({
      ...baseInput,
      groupBy: "service"
    });

    expect(result.summary).toEqual({
      chargeCount: 2,
      departmentCount: 1,
      pendingAmount: 900
    });
    expect(result.groups).toEqual(
      expect.arrayContaining([
        expect.objectContaining({
          key: "Complete Blood Count",
          chargeCount: 1,
          pendingAmount: 500
        }),
        expect.objectContaining({ key: "Chest X-Ray", chargeCount: 1, pendingAmount: 400 })
      ])
    );
  });

  it("filters by source module, financial status, charge number, department, PFA, and date", async () => {
    const { service } = serviceFixture();

    const result = await service.searchPendingCharges({
      ...baseInput,
      sourceModule: BillingSourceModule.LABORATORY,
      financialStatus: "NOT_INVOICED",
      chargeNumber: "000001",
      departmentId,
      pfaId,
      dateFrom: new Date("2026-08-01T08:00:00.000Z"),
      dateTo: new Date("2026-08-01T09:30:00.000Z")
    });

    expect(result.content).toHaveLength(1);
    expect(result.content[0]?.chargeNumber).toBe("CHG2026000001");
  });

  it("sorts by amount without mutating source data", async () => {
    const records = [chargeSheet()];
    const { service } = serviceFixture(records);

    const result = await service.searchPendingCharges({
      ...baseInput,
      sortBy: "amount",
      sortDirection: "asc"
    });

    expect(result.content.map((charge) => charge.netAmount)).toEqual([400, 500]);
    expect(records[0]?.charges[0]?.chargeNumber).toBe("CHG2026000002");
  });

  it("returns null pending amount when no authoritative charges are available", async () => {
    const { service } = serviceFixture([]);

    const result = await service.searchPendingCharges(baseInput);

    expect(result.summary).toEqual({
      chargeCount: 0,
      departmentCount: 0,
      pendingAmount: null
    });
  });

  it("rejects invalid pagination input", async () => {
    const { service } = serviceFixture();

    await expect(service.searchPendingCharges({ ...baseInput, size: 0 })).rejects.toBeInstanceOf(
      BusinessRuleError
    );
  });
});
