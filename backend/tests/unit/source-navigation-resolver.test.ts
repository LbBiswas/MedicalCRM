import { BillingSourceModule } from "@prisma/client";
import { prisma } from "../../src/database/prisma";
import { PrismaSourceNavigationResolver } from "../../src/modules/billing/source-navigation.resolver";

jest.mock("../../src/database/prisma", () => ({
  prisma: {
    radiologyOrder: { findFirst: jest.fn() },
    labOrder: { findFirst: jest.fn() },
    appointment: { findFirst: jest.fn() }
  }
}));

const hospitalId = "11111111-1111-4111-8111-111111111111";

describe("source navigation resolver", () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it("preserves radiology source navigation behavior", async () => {
    (prisma.radiologyOrder["findFirst"] as jest.Mock).mockResolvedValue({
      orderNumber: "RAD2026000001",
      items: [
        {
          lineNumber: 1,
          serviceNumberSnapshot: "RSV2026000001",
          serviceNameSnapshot: "Chest X-Ray",
          testNameSnapshot: "Chest X-Ray"
        }
      ]
    });

    const result = await new PrismaSourceNavigationResolver().resolve([
      {
        hospitalId,
        sourceModule: BillingSourceModule.RADIOLOGY,
        sourceReference: "RAD2026000001:ITEM:1:RADIOLOGY"
      }
    ]);

    expect(result.get("RADIOLOGY:RAD2026000001:ITEM:1:RADIOLOGY")).toMatchObject({
      sourceBusinessIdentifier: "RAD2026000001",
      sourceLineNumber: 1,
      sourceServiceIdentifier: "RSV2026000001",
      sourceDisplayName: "Chest X-Ray",
      targetRoute: "/radiology/orders/RAD2026000001",
      requiredPermission: "radiology.orders.read"
    });
  });

  it("resolves laboratory source navigation with business identifiers", async () => {
    const findLabOrder = prisma.labOrder["findFirst"] as jest.Mock;
    findLabOrder.mockResolvedValue({
      orderNumber: "LAB2026000001",
      items: [
        {
          lineNumber: 2,
          testCodeSnapshot: "CBC",
          testNameSnapshot: "Complete Blood Count"
        }
      ]
    });

    const result = await new PrismaSourceNavigationResolver().resolve([
      {
        hospitalId,
        sourceModule: BillingSourceModule.LABORATORY,
        sourceReference: "LAB2026000001:ITEM:2:LAB"
      }
    ]);

    expect(findLabOrder).toHaveBeenCalledWith(
      expect.objectContaining({
        where: { hospitalId, orderNumber: "LAB2026000001", deletedAt: null }
      })
    );
    expect(result.get("LABORATORY:LAB2026000001:ITEM:2:LAB")).toMatchObject({
      sourceBusinessIdentifier: "LAB2026000001",
      sourceLineNumber: 2,
      sourceServiceIdentifier: "CBC",
      sourceDisplayName: "Complete Blood Count",
      targetRoute: "/laboratory/orders/LAB2026000001",
      requiredPermission: "lab_orders.read"
    });
  });

  it("resolves appointment consultation source navigation with business identifiers", async () => {
    const findAppointment = prisma.appointment["findFirst"] as jest.Mock;
    findAppointment.mockResolvedValue({
      appointmentNumber: "APT2026000001"
    });

    const result = await new PrismaSourceNavigationResolver().resolve([
      {
        hospitalId,
        sourceModule: BillingSourceModule.APPOINTMENT,
        sourceReference: "APT2026000001:CONSULTATION"
      }
    ]);

    expect(findAppointment).toHaveBeenCalledWith(
      expect.objectContaining({
        where: { hospitalId, appointmentNumber: "APT2026000001", deletedAt: null }
      })
    );
    expect(result.get("APPOINTMENT:APT2026000001:CONSULTATION")).toMatchObject({
      sourceBusinessIdentifier: "APT2026000001",
      sourceLineNumber: null,
      sourceServiceIdentifier: null,
      sourceDisplayName: "Consultation",
      targetRoute: "/appointments/APT2026000001",
      requiredPermission: "appointments.read"
    });
  });

  it("falls back safely when a source reference cannot be resolved", async () => {
    const result = await new PrismaSourceNavigationResolver().resolve([
      {
        hospitalId,
        sourceModule: BillingSourceModule.LABORATORY,
        sourceReference: "invalid-reference"
      }
    ]);

    const findLabOrder = prisma.labOrder["findFirst"] as jest.Mock;
    expect(findLabOrder).not.toHaveBeenCalled();
    expect(result.get("LABORATORY:invalid-reference")).toMatchObject({
      sourceBusinessIdentifier: null,
      sourceDisplayName: null,
      targetRoute: null,
      requiredPermission: null
    });
  });
});
