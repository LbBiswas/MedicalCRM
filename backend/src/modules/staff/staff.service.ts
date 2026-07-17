import type { Request } from "express";
import { auditService } from "../audit/audit.service";
import { mapStaff } from "./staff.mapper";
import { StaffRepository } from "./staff.repository";
import type { StaffListInput, StaffUpdateInput, StaffWriteInput } from "./staff.validators";

export class StaffService {
  public constructor(private readonly staffRepository = new StaffRepository()) {}

  public async list(input: StaffListInput) {
    const result = await this.staffRepository.list({
      hospitalId: input.hospitalId,
      search: input.search,
      skip: input.page * input.size,
      take: input.size
    });
    return {
      content: result.content.map(mapStaff),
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

  public async create(request: Request, input: StaffWriteInput) {
    const staff = await this.staffRepository.create({
      hospital: { connect: { id: input.hospitalId } },
      user: { connect: { id: input.userId } },
      department: input.departmentId ? { connect: { id: input.departmentId } } : undefined,
      employeeId: input.employeeId,
      firstName: input.firstName,
      lastName: input.lastName,
      phone: input.phone,
      roleLabel: input.roleLabel,
      joinDate: input.joinDate ? new Date(input.joinDate) : undefined,
      status: input.status
    });
    await auditService.record(request, "staff.create", "staff_profile", staff.id);
    return mapStaff(staff);
  }

  public async update(request: Request, id: string, input: StaffUpdateInput) {
    const staff = await this.staffRepository.update(id, {
      department: input.departmentId ? { connect: { id: input.departmentId } } : undefined,
      employeeId: input.employeeId,
      firstName: input.firstName,
      lastName: input.lastName,
      phone: input.phone,
      roleLabel: input.roleLabel,
      joinDate: input.joinDate ? new Date(input.joinDate) : undefined,
      status: input.status
    });
    await auditService.record(request, "staff.update", "staff_profile", id);
    return mapStaff(staff);
  }
}

export const staffService = new StaffService();
