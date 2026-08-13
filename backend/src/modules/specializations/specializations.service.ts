import type { Request } from "express";
import { BusinessRuleError, ConflictError, NotFoundError } from "../../shared/errors/app-error";
import { createPaginatedDto } from "../../shared/utils/pagination";
import { auditService } from "../audit/audit.service";
import { mapSpecialization } from "./specializations.mapper";
import { SpecializationsRepository } from "./specializations.repository";
import type {
  SpecializationRestSearchInput,
  SpecializationRestUpdateInput,
  SpecializationRestWriteInput,
  SpecializationSearchInput,
  SpecializationStatusInput,
  SpecializationUpdateInput,
  SpecializationWriteInput
} from "./specializations.validators";

const statusToActive = (status: "ACTIVE" | "INACTIVE"): boolean => status === "ACTIVE";

export class SpecializationsService {
  public constructor(
    private readonly specializationsRepository = new SpecializationsRepository()
  ) {}

  public async search(input: SpecializationSearchInput) {
    const result = await this.specializationsRepository.search({
      hospitalId: input.hospitalId,
      departmentId: input.departmentId,
      search: input.search,
      active: input.status ? statusToActive(input.status) : input.active,
      skip: input.page * input.size,
      take: input.size,
      sortBy: input.sortBy,
      sortDirection: input.sortDirection
    });
    return createPaginatedDto(
      result.content.map(mapSpecialization),
      input.page,
      input.size,
      result.totalElements
    );
  }

  public async searchRest(hospitalId: string, input: SpecializationRestSearchInput) {
    return this.search({
      hospitalId,
      departmentId: input.departmentId,
      search: input.search,
      status: input.status,
      page: input.page,
      size: input.size,
      sortBy: input.sortBy,
      sortDirection: input.sortDirection
    });
  }

  public async get(hospitalId: string, id: string) {
    const specialization = await this.specializationsRepository.findById(hospitalId, id);
    if (!specialization) throw new NotFoundError("Specialization not found");
    return mapSpecialization(specialization);
  }

  public async create(request: Request, input: SpecializationWriteInput) {
    await this.assertUniqueSpeciality(input.hospitalId, input.departmentId, input.speciality);

    const specialization = await this.specializationsRepository.create({
      hospital: { connect: { id: input.hospitalId } },
      department: { connect: { id: input.departmentId } },
      speciality: input.speciality,
      description: input.description,
      active: input.active
    });
    await auditService.record(
      request,
      "specializations.create",
      "specialization",
      specialization.id
    );
    return mapSpecialization(specialization);
  }

  public async createRest(request: Request, input: SpecializationRestWriteInput) {
    const hospitalId = request.context.hospital?.id ?? "";
    return this.create(request, {
      hospitalId,
      departmentId: input.departmentId,
      speciality: input.name,
      description: input.description,
      active: statusToActive(input.status)
    });
  }

  public async update(request: Request, id: string, input: SpecializationUpdateInput) {
    const hospitalId = request.context.hospital?.id ?? "";
    const existing = await this.specializationsRepository.findById(hospitalId, id);
    if (!existing) throw new NotFoundError("Specialization not found");

    const nextDepartmentId = input.departmentId ?? existing.departmentId;
    const nextSpeciality = input.speciality ?? existing.speciality;
    if (nextDepartmentId !== existing.departmentId || nextSpeciality !== existing.speciality) {
      await this.assertUniqueSpeciality(hospitalId, nextDepartmentId, nextSpeciality, id);
    }

    const specialization = await this.specializationsRepository.update(id, {
      department: input.departmentId ? { connect: { id: input.departmentId } } : undefined,
      speciality: input.speciality,
      description: input.description,
      active: input.active
    });
    await auditService.record(request, "specializations.update", "specialization", id);
    return mapSpecialization(specialization);
  }

  public async updateRest(request: Request, id: string, input: SpecializationRestUpdateInput) {
    return this.update(request, id, {
      departmentId: input.departmentId,
      speciality: input.name,
      description: input.description,
      active: input.status ? statusToActive(input.status) : undefined
    });
  }

  public async updateStatus(request: Request, id: string, input: SpecializationStatusInput) {
    return this.update(request, id, { active: statusToActive(input.status) });
  }

  public async softDelete(request: Request, id: string): Promise<void> {
    const hospitalId = request.context.hospital?.id ?? "";
    const existing = await this.specializationsRepository.findById(hospitalId, id);
    if (!existing) throw new NotFoundError("Specialization not found");

    const doctorReferences = await this.specializationsRepository.countDoctorReferences(
      hospitalId,
      id
    );
    if (doctorReferences > 0) {
      throw new BusinessRuleError("Specialization is assigned to doctors and cannot be deleted");
    }

    await this.specializationsRepository.softDelete(id);
    await auditService.record(request, "specializations.delete", "specialization", id);
  }

  private async assertUniqueSpeciality(
    hospitalId: string,
    departmentId: string,
    speciality: string,
    currentSpecializationId?: string
  ): Promise<void> {
    const duplicate = await this.specializationsRepository.findBySpeciality(
      hospitalId,
      departmentId,
      speciality
    );
    if (duplicate && duplicate.id !== currentSpecializationId) {
      throw new ConflictError("Specialization already exists");
    }
  }
}

export const specializationsService = new SpecializationsService();
