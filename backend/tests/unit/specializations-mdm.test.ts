import type { Request } from "express";
import { BusinessRuleError, ConflictError, NotFoundError } from "../../src/shared/errors/app-error";
import { SpecializationsService } from "../../src/modules/specializations/specializations.service";
import {
  specializationRestSearchSchema,
  specializationRestWriteSchema,
  specializationWriteSchema
} from "../../src/modules/specializations/specializations.validators";

jest.mock("../../src/modules/audit/audit.service", () => ({
  auditService: {
    record: jest.fn().mockResolvedValue(undefined)
  }
}));

const hospitalId = "85c91b28-725c-45a9-8245-28150d953fa4";
const userId = "0068e8e4-74ad-4d45-a45b-0ba21d6e8ea4";
const departmentId = "06be64fd-8737-4ed1-850e-53adfbb18f17";
const specializationId = "3855d358-0002-48a8-938b-3db5b8b44d9b";

const specializationRecord = {
  id: specializationId,
  hospitalId,
  departmentId,
  speciality: "Cardiology",
  description: null,
  active: true,
  createdAt: new Date("2026-01-01T00:00:00.000Z"),
  updatedAt: new Date("2026-01-01T00:00:00.000Z"),
  department: {
    id: departmentId,
    name: "Cardiology",
    active: true
  }
};

const request = {
  context: {
    hospital: { id: hospitalId },
    user: { id: userId }
  }
} as Request;

const createRepository = () => ({
  search: jest.fn().mockResolvedValue({ content: [specializationRecord], totalElements: 1 }),
  findById: jest.fn().mockResolvedValue(specializationRecord),
  findBySpeciality: jest.fn().mockResolvedValue(null),
  countDoctorReferences: jest.fn().mockResolvedValue(0),
  create: jest.fn().mockResolvedValue(specializationRecord),
  update: jest.fn().mockResolvedValue(specializationRecord),
  softDelete: jest.fn().mockResolvedValue({ ...specializationRecord, active: false })
});

describe("MDM Doctor Specialization backend", () => {
  it("normalizes legacy specialization creation input", () => {
    expect(
      specializationWriteSchema.parse({
        hospitalId,
        departmentId,
        speciality: " Cardiology "
      })
    ).toMatchObject({ speciality: "Cardiology", active: true });
  });

  it("normalizes REST specialization code and name payload", () => {
    expect(
      specializationRestWriteSchema.parse({
        departmentId,
        code: " cardio ",
        name: " Cardiology ",
        status: "INACTIVE"
      })
    ).toEqual({ departmentId, code: "CARDIO", name: "Cardiology", status: "INACTIVE" });
  });

  it("uses tenant-derived REST search defaults", () => {
    expect(specializationRestSearchSchema.parse({ status: "ACTIVE" })).toEqual({
      status: "ACTIVE",
      page: 0,
      size: 20,
      sortBy: "name",
      sortDirection: "asc"
    });
  });

  it("blocks duplicate specialization during create", async () => {
    const repository = createRepository();
    repository.findBySpeciality.mockResolvedValue(specializationRecord);
    const service = new SpecializationsService(repository);

    await expect(
      service.create(request, {
        hospitalId,
        departmentId,
        speciality: "Cardiology",
        active: true
      })
    ).rejects.toBeInstanceOf(ConflictError);
  });

  it("updates specialization status through active without schema changes", async () => {
    const repository = createRepository();
    const service = new SpecializationsService(repository);

    await service.updateStatus(request, specializationId, { status: "INACTIVE" });

    expect(repository.update).toHaveBeenCalledWith(
      specializationId,
      expect.objectContaining({ active: false })
    );
  });

  it("blocks soft delete when doctors reference the specialization", async () => {
    const repository = createRepository();
    repository.countDoctorReferences.mockResolvedValue(1);
    const service = new SpecializationsService(repository);

    await expect(service.softDelete(request, specializationId)).rejects.toBeInstanceOf(
      BusinessRuleError
    );
  });

  it("returns not found for missing specialization", async () => {
    const repository = createRepository();
    repository.findById.mockResolvedValue(null);
    const service = new SpecializationsService(repository);

    await expect(service.get(hospitalId, specializationId)).rejects.toBeInstanceOf(NotFoundError);
  });
});
