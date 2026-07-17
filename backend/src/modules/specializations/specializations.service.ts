import type { Request } from "express";
import { auditService } from "../audit/audit.service";
import { mapSpecialization } from "./specializations.mapper";
import { SpecializationsRepository } from "./specializations.repository";
import type {
  SpecializationSearchInput,
  SpecializationUpdateInput,
  SpecializationWriteInput
} from "./specializations.validators";

export class SpecializationsService {
  public constructor(
    private readonly specializationsRepository = new SpecializationsRepository()
  ) {}

  public async search(input: SpecializationSearchInput) {
    const result = await this.specializationsRepository.search({
      hospitalId: input.hospitalId,
      departmentId: input.departmentId,
      search: input.search,
      active: input.active,
      skip: input.page * input.size,
      take: input.size
    });
    return {
      content: result.content.map(mapSpecialization),
      page: input.page,
      pageNumber: input.page,
      size: input.size,
      pageSize: input.size,
      totalElements: result.totalElements,
      totalPages: Math.ceil(result.totalElements / input.size),
      first: input.page === 0,
      last: (input.page + 1) * input.size >= result.totalElements,
      hasNext: (input.page + 1) * input.size < result.totalElements,
      hasPrevious: input.page > 0
    };
  }

  public async create(request: Request, input: SpecializationWriteInput) {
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

  public async update(request: Request, id: string, input: SpecializationUpdateInput) {
    const specialization = await this.specializationsRepository.update(id, {
      department: input.departmentId ? { connect: { id: input.departmentId } } : undefined,
      speciality: input.speciality,
      description: input.description,
      active: input.active
    });
    await auditService.record(request, "specializations.update", "specialization", id);
    return mapSpecialization(specialization);
  }
}

export const specializationsService = new SpecializationsService();
