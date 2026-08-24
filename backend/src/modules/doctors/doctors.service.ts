import type { Request } from "express";
import {
  AuthorizationError,
  BusinessRuleError,
  ConflictError,
  NotFoundError
} from "../../shared/errors/app-error";
import { auditService } from "../audit/audit.service";
import { passwordService } from "../auth/password.service";
import { PERMISSIONS } from "../rbac/rbac.constants";
import { mapDoctor } from "./doctors.mapper";
import { DoctorsRepository } from "./doctors.repository";
import type {
  DoctorProvisionWithAccountInput,
  DoctorSearchInput,
  DoctorUpdateInput,
  DoctorWriteInput
} from "./doctors.validators";

export class DoctorsService {
  public constructor(private readonly doctorsRepository = new DoctorsRepository()) {}

  public async search(input: DoctorSearchInput) {
    const result = await this.doctorsRepository.search({
      hospitalId: input.hospitalId,
      departmentId: input.departmentId,
      specializationId: input.specializationId,
      search: input.search,
      active: input.active,
      skip: input.page * input.size,
      take: input.size
    });
    return {
      content: result.content.map(mapDoctor),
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

  public async get(hospitalId: string, id: string) {
    const doctor = await this.doctorsRepository.findById(hospitalId, id);
    if (!doctor) throw new NotFoundError("Doctor not found");
    return mapDoctor(doctor);
  }

  public async create(request: Request, input: DoctorWriteInput) {
    const doctor = await this.doctorsRepository.create({
      data: {
        hospital: { connect: { id: input.hospitalId } },
        user: input.userId ? { connect: { id: input.userId } } : undefined,
        department: { connect: { id: input.departmentId } },
        doctorCode: input.doctorCode,
        firstName: input.firstName,
        lastName: input.lastName,
        email: input.email,
        phone: input.phone,
        experienceYears: input.experienceYears,
        consultationCharge: input.consultationCharge,
        active: input.active
      },
      degrees: input.degrees,
      specializationIds: input.specializationIds,
      availability: input.availability,
      leaves: input.leaves.map((leave) => ({
        leaveStart: new Date(leave.leaveStart),
        leaveEnd: new Date(leave.leaveEnd),
        reason: leave.reason,
        status: leave.status
      }))
    });
    await auditService.record(request, "doctors.create", "doctor_profile", doctor.id);
    return mapDoctor(doctor);
  }

  public async provisionWithAccount(request: Request, input: DoctorProvisionWithAccountInput) {
    this.ensureProvisioningPermissions(request);
    if (request.context.hospital?.id !== input.doctor.hospitalId) {
      throw new AuthorizationError("Hospital context mismatch");
    }

    try {
      const doctor = await this.doctorsRepository.provisionWithAccount({
        hospitalId: input.doctor.hospitalId,
        doctorData: {
          hospital: { connect: { id: input.doctor.hospitalId } },
          department: { connect: { id: input.doctor.departmentId } },
          doctorCode: input.doctor.doctorCode,
          firstName: input.doctor.firstName,
          lastName: input.doctor.lastName,
          email: input.doctor.email,
          phone: input.doctor.phone,
          experienceYears: input.doctor.experienceYears,
          consultationCharge: input.doctor.consultationCharge,
          active: input.doctor.active
        },
        account:
          input.account.mode === "create"
            ? {
                mode: "create",
                username: input.account.username,
                email: input.account.email,
                phone: input.account.phone,
                fullName: input.account.fullName,
                passwordHash: await passwordService.hash(input.account.password),
                employeeId: input.account.employeeId
              }
            : {
                mode: "link",
                userId: input.account.userId,
                employeeId: input.account.employeeId
              },
        degrees: input.doctor.degrees,
        specializationIds: input.doctor.specializationIds,
        availability: input.doctor.availability,
        leaves: input.doctor.leaves.map((leave) => ({
          leaveStart: new Date(leave.leaveStart),
          leaveEnd: new Date(leave.leaveEnd),
          reason: leave.reason,
          status: leave.status
        }))
      });
      await auditService.record(request, "doctors.account.provision", "doctor_profile", doctor.id);
      return mapDoctor(doctor);
    } catch (error) {
      if (this.isKnownProvisioningConflict(error)) {
        throw new ConflictError(error.message);
      }
      if (error instanceof Error && error.message === "Doctor role is not configured") {
        throw new BusinessRuleError("Doctor role is not configured");
      }
      throw error;
    }
  }

  public async update(request: Request, id: string, input: DoctorUpdateInput) {
    const doctor = await this.doctorsRepository.update(id, {
      data: {
        user: input.userId ? { connect: { id: input.userId } } : undefined,
        department: input.departmentId ? { connect: { id: input.departmentId } } : undefined,
        doctorCode: input.doctorCode,
        firstName: input.firstName,
        lastName: input.lastName,
        email: input.email,
        phone: input.phone,
        experienceYears: input.experienceYears,
        consultationCharge: input.consultationCharge,
        active: input.active
      },
      degrees: input.degrees,
      specializationIds: input.specializationIds,
      availability: input.availability,
      leaves: input.leaves?.map((leave) => ({
        leaveStart: new Date(leave.leaveStart),
        leaveEnd: new Date(leave.leaveEnd),
        reason: leave.reason,
        status: leave.status
      }))
    });
    await auditService.record(request, "doctors.update", "doctor_profile", id);
    return mapDoctor(doctor);
  }

  public async softDelete(request: Request, id: string): Promise<void> {
    await this.doctorsRepository.softDelete(id);
    await auditService.record(request, "doctors.delete", "doctor_profile", id);
  }

  public stats(hospitalId: string) {
    return this.doctorsRepository.stats(hospitalId);
  }

  private ensureProvisioningPermissions(request: Request): void {
    const permissions = request.context.user?.permissions ?? [];
    const required = [
      PERMISSIONS.DOCTORS_CREATE,
      PERMISSIONS.USERS_CREATE,
      PERMISSIONS.USERS_MANAGE_ROLES
    ];
    if (!required.every((permission) => permissions.includes(permission))) {
      throw new AuthorizationError("Doctor account provisioning requires doctor, user, and role permissions");
    }
  }

  private isKnownProvisioningConflict(error: unknown): error is Error {
    if (!(error instanceof Error)) return false;
    return [
      "Linked user was not found",
      "Linked user is not active",
      "User already has an active doctor profile"
    ].includes(error.message);
  }
}

export const doctorsService = new DoctorsService();
