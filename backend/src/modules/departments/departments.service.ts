import type { Request } from "express";
import { NotFoundError } from "../../shared/errors/app-error";
import { auditService } from "../audit/audit.service";
import { mapDepartment } from "./departments.mapper";
import { DepartmentsRepository } from "./departments.repository";
import type {
  DepartmentSearchInput,
  DepartmentUpdateInput,
  DepartmentWriteInput
} from "./departments.validators";

export class DepartmentsService {
  public constructor(private readonly departmentsRepository = new DepartmentsRepository()) {}

  public async search(input: DepartmentSearchInput) {
    const result = await this.departmentsRepository.search({
      hospitalId: input.hospitalId,
      search: input.search,
      active: input.active,
      skip: input.page * input.size,
      take: input.size
    });
    return {
      content: result.content.map(mapDepartment),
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

  public async byHospital(hospitalId: string) {
    return (await this.departmentsRepository.byHospital(hospitalId)).map(mapDepartment);
  }

  public async get(hospitalId: string, id: string) {
    const department = await this.departmentsRepository.findById(hospitalId, id);
    if (!department) throw new NotFoundError("Department not found");
    return mapDepartment(department);
  }

  public async create(request: Request, input: DepartmentWriteInput) {
    const department = await this.departmentsRepository.create({
      hospital: { connect: { id: input.hospitalId } },
      deptCode: input.deptCode,
      name: input.name,
      description: input.description,
      location: input.location,
      phone: input.phone,
      headDoctor: input.headDoctorId ? { connect: { id: input.headDoctorId } } : undefined,
      active: input.active
    });
    await auditService.record(request, "departments.create", "department", department.id);
    return mapDepartment(department);
  }

  public async update(request: Request, id: string, input: DepartmentUpdateInput) {
    const department = await this.departmentsRepository.update(id, {
      deptCode: input.deptCode,
      name: input.name,
      description: input.description,
      location: input.location,
      phone: input.phone,
      headDoctor: input.headDoctorId ? { connect: { id: input.headDoctorId } } : undefined,
      active: input.active
    });
    await auditService.record(request, "departments.update", "department", id);
    return mapDepartment(department);
  }

  public async softDelete(request: Request, id: string): Promise<void> {
    await this.departmentsRepository.softDelete(id);
    await auditService.record(request, "departments.delete", "department", id);
  }
}

export const departmentsService = new DepartmentsService();
