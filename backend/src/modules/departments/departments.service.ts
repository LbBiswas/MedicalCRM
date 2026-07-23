import type { Request } from "express";
import { BusinessRuleError, ConflictError, NotFoundError } from "../../shared/errors/app-error";
import { createPaginatedDto } from "../../shared/utils/pagination";
import { auditService } from "../audit/audit.service";
import { mapDepartment } from "./departments.mapper";
import { DepartmentsRepository } from "./departments.repository";
import type {
  DepartmentRestSearchInput,
  DepartmentRestUpdateInput,
  DepartmentRestWriteInput,
  DepartmentSearchInput,
  DepartmentStatusInput,
  DepartmentUpdateInput,
  DepartmentWriteInput
} from "./departments.validators";

const statusToActive = (status: "ACTIVE" | "INACTIVE"): boolean => status === "ACTIVE";

export class DepartmentsService {
  public constructor(private readonly departmentsRepository = new DepartmentsRepository()) {}

  public async search(input: DepartmentSearchInput) {
    const result = await this.departmentsRepository.search({
      hospitalId: input.hospitalId,
      search: input.search,
      active: input.status ? statusToActive(input.status) : input.active,
      skip: input.page * input.size,
      take: input.size,
      sortBy: input.sortBy,
      sortDirection: input.sortDirection
    });
    return createPaginatedDto(
      result.content.map(mapDepartment),
      input.page,
      input.size,
      result.totalElements
    );
  }

  public async searchRest(hospitalId: string, input: DepartmentRestSearchInput) {
    return this.search({
      hospitalId,
      search: input.search,
      status: input.status,
      page: input.page,
      size: input.size,
      sortBy: input.sortBy,
      sortDirection: input.sortDirection
    });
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
    await this.assertUniqueCode(input.hospitalId, input.deptCode);
    await this.assertUniqueName(input.hospitalId, input.name);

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

  public async createRest(request: Request, input: DepartmentRestWriteInput) {
    const hospitalId = request.context.hospital?.id ?? "";
    return this.create(request, {
      hospitalId,
      deptCode: input.code,
      name: input.name,
      description: input.description,
      active: statusToActive(input.status)
    });
  }

  public async update(request: Request, id: string, input: DepartmentUpdateInput) {
    const hospitalId = request.context.hospital?.id ?? "";
    const existing = await this.departmentsRepository.findById(hospitalId, id);
    if (!existing) throw new NotFoundError("Department not found");

    if (input.deptCode && input.deptCode !== existing.deptCode) {
      await this.assertUniqueCode(hospitalId, input.deptCode, id);
    }
    if (input.name && input.name !== existing.name) {
      await this.assertUniqueName(hospitalId, input.name, id);
    }

    const department = await this.departmentsRepository.update(hospitalId, id, {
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

  public async updateRest(request: Request, id: string, input: DepartmentRestUpdateInput) {
    return this.update(request, id, {
      deptCode: input.code,
      name: input.name,
      description: input.description,
      active: input.status ? statusToActive(input.status) : undefined
    });
  }

  public async updateStatus(request: Request, id: string, input: DepartmentStatusInput) {
    return this.update(request, id, { active: statusToActive(input.status) });
  }

  public async softDelete(request: Request, id: string): Promise<void> {
    const hospitalId = request.context.hospital?.id ?? "";
    const existing = await this.departmentsRepository.findById(hospitalId, id);
    if (!existing) throw new NotFoundError("Department not found");

    const doctorReferences = await this.departmentsRepository.countDoctorReferences(hospitalId, id);
    if (doctorReferences > 0) {
      throw new BusinessRuleError("Department is referenced by doctors and cannot be deleted");
    }

    await this.departmentsRepository.softDelete(hospitalId, id);
    await auditService.record(request, "departments.delete", "department", id);
  }

  private async assertUniqueCode(
    hospitalId: string,
    deptCode: string,
    currentDepartmentId?: string
  ): Promise<void> {
    const duplicate = await this.departmentsRepository.findByCode(hospitalId, deptCode);
    if (duplicate && duplicate.id !== currentDepartmentId) {
      throw new ConflictError("Department code already exists");
    }
  }

  private async assertUniqueName(
    hospitalId: string,
    name: string,
    currentDepartmentId?: string
  ): Promise<void> {
    const duplicate = await this.departmentsRepository.findByName(hospitalId, name);
    if (duplicate && duplicate.id !== currentDepartmentId) {
      throw new ConflictError("Department name already exists");
    }
  }
}

export const departmentsService = new DepartmentsService();
