import type { Request } from "express";
import { BusinessRuleError, ConflictError, NotFoundError } from "../../src/shared/errors/app-error";
import { DepartmentsService } from "../../src/modules/departments/departments.service";
import {
  departmentRestSearchSchema,
  departmentRestWriteSchema,
  departmentWriteSchema
} from "../../src/modules/departments/departments.validators";

jest.mock("../../src/modules/audit/audit.service", () => ({
  auditService: {
    record: jest.fn().mockResolvedValue(undefined)
  }
}));

const hospitalId = "85c91b28-725c-45a9-8245-28150d953fa4";
const userId = "0068e8e4-74ad-4d45-a45b-0ba21d6e8ea4";
const departmentId = "06be64fd-8737-4ed1-850e-53adfbb18f17";

const departmentRecord = {
  id: departmentId,
  hospitalId,
  deptCode: "CARD",
  name: "Cardiology",
  description: null,
  location: null,
  phone: null,
  headDoctorId: null,
  active: true,
  createdAt: new Date("2026-01-01T00:00:00.000Z"),
  updatedAt: new Date("2026-01-01T00:00:00.000Z"),
  deletedAt: null
};

const request = {
  context: {
    hospital: { id: hospitalId },
    user: { id: userId }
  }
} as Request;

const createRepository = () => ({
  search: jest.fn().mockResolvedValue({ content: [departmentRecord], totalElements: 1 }),
  byHospital: jest.fn().mockResolvedValue([departmentRecord]),
  findById: jest.fn().mockResolvedValue(departmentRecord),
  findByCode: jest.fn().mockResolvedValue(null),
  findByName: jest.fn().mockResolvedValue(null),
  countDoctorReferences: jest.fn().mockResolvedValue(0),
  create: jest.fn().mockResolvedValue(departmentRecord),
  update: jest.fn().mockResolvedValue(departmentRecord),
  softDelete: jest.fn().mockResolvedValue({ ...departmentRecord, active: false })
});

describe("MDM Department backend foundation", () => {
  it("normalizes legacy department creation code", () => {
    expect(
      departmentWriteSchema.parse({
        hospitalId,
        deptCode: " card ",
        name: " Cardiology "
      })
    ).toMatchObject({ deptCode: "CARD", name: "Cardiology", active: true });
  });

  it("normalizes REST create payload into MDM status shape", () => {
    expect(
      departmentRestWriteSchema.parse({
        code: " ent ",
        name: " ENT ",
        status: "INACTIVE"
      })
    ).toEqual({ code: "ENT", name: "ENT", status: "INACTIVE" });
  });

  it("uses tenant-derived REST search defaults", () => {
    expect(departmentRestSearchSchema.parse({ status: "ACTIVE" })).toEqual({
      status: "ACTIVE",
      page: 0,
      size: 20,
      sortBy: "name",
      sortDirection: "asc"
    });
  });

  it("blocks duplicate department code during create", async () => {
    const repository = createRepository();
    repository.findByCode.mockResolvedValue(departmentRecord);
    const service = new DepartmentsService(repository);

    await expect(
      service.create(request, { hospitalId, deptCode: "CARD", name: "Cardiology", active: true })
    ).rejects.toBeInstanceOf(ConflictError);
  });

  it("blocks duplicate department name during update", async () => {
    const repository = createRepository();
    repository.findByName.mockResolvedValue({ ...departmentRecord, id: userId });
    const service = new DepartmentsService(repository);

    await expect(
      service.update(request, departmentId, { name: "Neurology" })
    ).rejects.toBeInstanceOf(ConflictError);
  });

  it("updates department status through active without renaming schema fields", async () => {
    const repository = createRepository();
    const service = new DepartmentsService(repository);

    await service.updateStatus(request, departmentId, { status: "INACTIVE" });

    expect(repository.update).toHaveBeenCalledWith(
      hospitalId,
      departmentId,
      expect.objectContaining({ active: false })
    );
  });

  it("blocks soft delete when doctors reference the department", async () => {
    const repository = createRepository();
    repository.countDoctorReferences.mockResolvedValue(1);
    const service = new DepartmentsService(repository);

    await expect(service.softDelete(request, departmentId)).rejects.toBeInstanceOf(
      BusinessRuleError
    );
  });

  it("returns not found for missing department", async () => {
    const repository = createRepository();
    repository.findById.mockResolvedValue(null);
    const service = new DepartmentsService(repository);

    await expect(service.get(hospitalId, departmentId)).rejects.toBeInstanceOf(NotFoundError);
  });
});
