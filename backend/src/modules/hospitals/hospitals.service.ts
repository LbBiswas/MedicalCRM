import type { Request } from "express";
import { NotFoundError } from "../../shared/errors/app-error";
import { auditService } from "../audit/audit.service";
import { mapHospital, mapUserHospital } from "./hospitals.mapper";
import { HospitalsRepository } from "./hospitals.repository";
import type {
  CreateHospitalInput,
  ListHospitalsInput,
  UpdateHospitalInput
} from "./hospitals.validators";

export class HospitalsService {
  public constructor(private readonly hospitalsRepository = new HospitalsRepository()) {}

  public async list(input: ListHospitalsInput) {
    const result = await this.hospitalsRepository.list({
      search: input.search,
      skip: input.page * input.size,
      take: input.size
    });
    return {
      content: result.content.map(mapHospital),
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

  public async get(id: string) {
    const hospital = await this.hospitalsRepository.findById(id);
    if (!hospital) {
      throw new NotFoundError("Hospital not found");
    }
    return mapHospital(hospital);
  }

  public async create(request: Request, input: CreateHospitalInput) {
    const hospital = await this.hospitalsRepository.create(input);
    await auditService.record(request, "hospitals.create", "hospital", hospital.id);
    return mapHospital(hospital);
  }

  public async update(request: Request, id: string, input: UpdateHospitalInput) {
    const hospital = await this.hospitalsRepository.update(id, input);
    await auditService.record(request, "hospitals.update", "hospital", id);
    return mapHospital(hospital);
  }

  public async deactivate(request: Request, id: string): Promise<void> {
    await this.hospitalsRepository.deactivate(id);
    await auditService.record(request, "hospitals.deactivate", "hospital", id);
  }

  public async userHospitals(username: string) {
    const memberships = await this.hospitalsRepository.userHospitals(username);
    return memberships.map(mapUserHospital);
  }
}

export const hospitalsService = new HospitalsService();
