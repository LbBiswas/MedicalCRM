import { BillingSourceModule } from "@prisma/client";
import { PendingChargesService } from "../../src/modules/billing/pending-charges.service";
import { NotFoundError } from "../../src/shared/errors/app-error";

const hospitalId = "11111111-1111-4111-8111-111111111111";
const pfaId = "22222222-2222-4222-8222-222222222222";
const patientId = "33333333-3333-4333-8333-333333333333";

const context = { hospitalId, actorUserId: "44444444-4444-4444-8444-444444444444" };

function serviceFixture() {
  const aggregation = {
    searchPendingCharges: jest.fn().mockResolvedValue({
      content: [
        {
          businessIdentifier: "CHG2026000001",
          chargeNumber: "CHG2026000001",
          patient: { patientNumber: "PAT2026000001", displayName: "Ani Test", phone: "9999999999" },
          pfa: { pfaNumber: "PFA2026000001", status: "ACTIVE" },
          department: "Laboratory",
          sourceModule: BillingSourceModule.LABORATORY,
          chargeType: "LABORATORY",
          serviceName: "Complete Blood Count",
          serviceVersion: 1,
          pricingPolicyVersion: null,
          quantity: 1,
          unitPriceSnapshot: 250,
          discountSnapshot: null,
          taxSnapshot: null,
          netAmount: 250,
          financialStatus: "NOT_INVOICED",
          createdDate: "2026-08-01T00:00:00.000Z",
          snapshot: {
            serviceCode: "LAB-CBC",
            serviceName: "Complete Blood Count",
            category: "LABORATORY",
            serviceVersion: 1,
            pricingPolicyVersion: null,
            unitPrice: 250,
            discount: null,
            tax: null
          }
        }
      ],
      groups: [
        { key: "Laboratory", label: "Laboratory", chargeCount: 1, pendingAmount: 250, charges: [] }
      ],
      summary: { chargeCount: 1, departmentCount: 1, pendingAmount: 250 },
      page: 0,
      size: 20,
      totalElements: 1,
      totalPages: 1
    })
  };
  const pfas = {
    findById: jest.fn().mockResolvedValue({
      id: pfaId,
      patientId,
      pfaNumber: "PFA2026000001"
    }),
    search: jest.fn().mockResolvedValue({
      content: [{ id: pfaId, patientId, pfaNumber: "PFA2026000001" }],
      totalElements: 1
    })
  };
  const service = new PendingChargesService(aggregation, pfas);
  return { service, aggregation, pfas };
}

describe("pending charges service", () => {
  it("returns API response with metadata, pagination, groups, summary, and business identifiers only", async () => {
    const { service } = serviceFixture();

    const result = await service.getForPfa(context, "PFA2026000001", {
      groupBy: "department",
      sortBy: "date",
      sortDirection: "desc",
      page: 0,
      pageSize: 20
    });

    expect(result.metadata).toMatchObject({
      aggregationVersion: "EF3A.v1",
      pfaNumber: "PFA2026000001"
    });
    expect(result.pagination).toEqual({ page: 0, pageSize: 20, totalRecords: 1, totalPages: 1 });
    expect(result.summary).toEqual({ chargeCount: 1, departmentCount: 1, pendingAmount: 250 });
    expect(result.departmentGroups).toHaveLength(1);
    expect(result.charges[0]?.businessIdentifier).toBe("CHG2026000001");
    expect(JSON.stringify(result)).not.toContain(pfaId);
    expect(JSON.stringify(result)).not.toContain(patientId);
  });

  it("resolves path identifier by internal id but does not expose it in response", async () => {
    const { service, aggregation, pfas } = serviceFixture();

    const result = await service.getForPfa(context, pfaId, {
      groupBy: "department",
      sortBy: "amount",
      sortDirection: "asc",
      page: 1,
      pageSize: 10
    });

    expect(pfas.findById).toHaveBeenCalledWith(hospitalId, pfaId);
    expect(aggregation.searchPendingCharges).toHaveBeenCalledWith(
      expect.objectContaining({ pfaId, patientId, page: 1, size: 10, sortBy: "amount" })
    );
    expect(JSON.stringify(result)).not.toContain(pfaId);
  });

  it("throws not found for unknown PFA business identifier", async () => {
    const { service, pfas } = serviceFixture();
    pfas.search.mockResolvedValueOnce({ content: [], totalElements: 0 });

    await expect(
      service.getForPfa(context, "PFA404", {
        groupBy: "department",
        sortBy: "date",
        sortDirection: "desc",
        page: 0,
        pageSize: 20
      })
    ).rejects.toBeInstanceOf(NotFoundError);
  });
});
