import { NotFoundError, ValidationError } from "../../src/shared/errors/app-error";
import { RadiologyServiceMasterService } from "../../src/modules/radiology/radiology-service-master.service";

const context = { hospitalId: "hospital-1", actorUserId: "user-1" };
const serviceId = "11111111-1111-4111-8111-111111111111";
const serviceNumber = "RSV2026000003";

function createServiceRecord(overrides: Record<string, unknown> = {}) {
  return {
    id: serviceId,
    serviceNumber,
    serviceName: "Chest X-Ray PA View",
    shortName: "CXR PA",
    categoryId: "22222222-2222-4222-8222-222222222222",
    departmentId: null,
    clinicalDescription: "Plain radiography",
    preparationInstructions: null,
    estimatedDurationMinutes: 15,
    turnaroundTimeMinutes: 120,
    requiresContrast: false,
    requiresFasting: false,
    requiresConsent: false,
    genderRestriction: null,
    minAgeYears: null,
    maxAgeYears: null,
    defaultPriority: "ROUTINE",
    defaultNotes: null,
    status: "ACTIVE",
    displayOrder: 0,
    active: true,
    createdAt: new Date("2026-08-10T00:00:00.000Z"),
    updatedAt: new Date("2026-08-10T00:00:00.000Z"),
    version: 1,
    category: { categoryNumber: "RSC2026000001", businessCode: "XRAY", name: "X-Ray" },
    department: null,
    ...overrides
  };
}

function createRepository(overrides: Record<string, unknown> = {}) {
  return {
    findServiceById: jest.fn().mockResolvedValue(null),
    findServiceByServiceNumber: jest.fn().mockResolvedValue(null),
    ...overrides
  };
}

function createService(repository = createRepository()) {
  return new RadiologyServiceMasterService(
    () => repository as never,
    { generate: jest.fn() },
    { findById: jest.fn() },
    async (operation) => operation({} as never)
  );
}

describe("RadiologyServiceMasterService business identifier resolution", () => {
  it("loads a radiology service by service number", async () => {
    const repository = createRepository({
      findServiceByServiceNumber: jest.fn().mockResolvedValue(createServiceRecord())
    });
    const service = createService(repository);

    const result = await service.getService(context, serviceNumber);

    expect(result.serviceNumber).toBe(serviceNumber);
    expect(repository.findServiceByServiceNumber).toHaveBeenCalledWith(
      context.hospitalId,
      serviceNumber
    );
    expect(repository.findServiceById).not.toHaveBeenCalled();
  });

  it("preserves UUID lookup compatibility for internal callers", async () => {
    const repository = createRepository({
      findServiceById: jest.fn().mockResolvedValue(createServiceRecord())
    });
    const service = createService(repository);

    const result = await service.getService(context, serviceId);

    expect(result.serviceNumber).toBe(serviceNumber);
    expect(repository.findServiceById).toHaveBeenCalledWith(context.hospitalId, serviceId);
    expect(repository.findServiceByServiceNumber).not.toHaveBeenCalled();
  });

  it("returns not found for an unknown service number", async () => {
    const service = createService();

    await expect(service.getService(context, "RSV2099000999")).rejects.toBeInstanceOf(
      NotFoundError
    );
  });

  it("rejects non-radiology business identifiers", async () => {
    const service = createService();

    await expect(service.getService(context, "PAT20260010")).rejects.toBeInstanceOf(
      ValidationError
    );
  });
});
