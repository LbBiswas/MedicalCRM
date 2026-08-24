import type { Prisma } from "@prisma/client";
import type { Request } from "express";
import { NotFoundError } from "../../shared/errors/app-error";
import { auditService } from "../audit/audit.service";
import { mapAppointment } from "../appointments/appointments.mapper";
import { doctorIdentityService, type DoctorIdentityService } from "./doctor-identity.service";
import {
  doctorPatientAuthorizationService,
  type DoctorPatientAuthorizationService
} from "./doctor-patient-authorization.service";
import { DoctorWorkspaceRepository } from "./doctor-workspace.repository";
import type {
  DoctorWorkspaceAppointmentSearchInput,
  DoctorWorkspacePatientSearchInput
} from "./doctor-workspace.validators";

function toDateOnly(value: string): Date {
  return new Date(`${value}T00:00:00.000Z`);
}

function parseAppointmentSort(sort: readonly string[]): Prisma.AppointmentOrderByWithRelationInput[] {
  const allowedFields = new Set([
    "appointmentDate",
    "appointmentTime",
    "createdAt",
    "updatedAt",
    "status",
    "appointmentNumber"
  ]);
  return sort.map((item) => {
    const [field = "appointmentDate", direction = "asc"] = item.split(",");
    const key = allowedFields.has(field) ? field : "appointmentDate";
    return { [key]: direction.toLowerCase() === "desc" ? "desc" : "asc" };
  });
}

function parsePatientSort(sort: readonly string[]): Prisma.PatientOrderByWithRelationInput[] {
  const allowedFields = new Set(["patientId", "firstName", "lastName", "createdAt", "updatedAt"]);
  return sort.map((item) => {
    const [field = "lastName", direction = "asc"] = item.split(",");
    const key = allowedFields.has(field) ? field : "lastName";
    return { [key]: direction.toLowerCase() === "desc" ? "desc" : "asc" };
  });
}

function mapDoctorWorkspacePatient(patient: {
  readonly id: string;
  readonly hospitalId: string;
  readonly patientId: string;
  readonly firstName: string;
  readonly lastName: string;
  readonly email: string | null;
  readonly phone: string;
  readonly dateOfBirth: Date;
  readonly genderCode: string;
  readonly status: string;
  readonly createdAt: Date;
  readonly updatedAt: Date;
}) {
  return {
    id: patient.id,
    hospitalId: patient.hospitalId,
    patientId: patient.patientId,
    patientNumber: patient.patientId,
    firstName: patient.firstName,
    lastName: patient.lastName,
    fullName: `${patient.firstName} ${patient.lastName}`,
    email: patient.email,
    phone: patient.phone,
    dateOfBirth: patient.dateOfBirth.toISOString().slice(0, 10),
    gender: patient.genderCode,
    status: patient.status,
    createdAt: patient.createdAt.toISOString(),
    updatedAt: patient.updatedAt.toISOString()
  };
}

export class DoctorWorkspaceService {
  public constructor(
    private readonly repository = new DoctorWorkspaceRepository(),
    private readonly identityService: Pick<DoctorIdentityService, "resolveFromRequest"> =
      doctorIdentityService,
    private readonly patientAuthorization: Pick<
      DoctorPatientAuthorizationService,
      "authorizePatientByNumber"
    > = doctorPatientAuthorizationService
  ) {}

  public async searchAppointments(request: Request, input: DoctorWorkspaceAppointmentSearchInput) {
    const identity = await this.identityService.resolveFromRequest(request);
    const result = await this.repository.searchAppointments({
      hospitalId: identity.hospitalId,
      doctorId: identity.doctor.id,
      appointmentDate: input.appointmentDate ? toDateOnly(input.appointmentDate) : undefined,
      dateFrom: input.dateFrom ? toDateOnly(input.dateFrom) : undefined,
      dateTo: input.dateTo ? toDateOnly(input.dateTo) : undefined,
      status: input.status,
      search: input.search,
      skip: input.page * input.size,
      take: input.size,
      orderBy: parseAppointmentSort(input.sort)
    });

    return {
      content: result.content.map(mapAppointment),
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

  public async getAppointment(request: Request, appointmentNumber: string) {
    const identity = await this.identityService.resolveFromRequest(request);
    const appointment = await this.repository.findAppointmentByNumber({
      hospitalId: identity.hospitalId,
      doctorId: identity.doctor.id,
      appointmentNumber
    });
    if (!appointment) {
      throw new NotFoundError("Appointment not found");
    }
    await auditService.record(
      request,
      "doctor_workspace.appointment.read",
      "appointment",
      appointment.id
    );
    return mapAppointment(appointment);
  }

  public async searchPatients(request: Request, input: DoctorWorkspacePatientSearchInput) {
    const identity = await this.identityService.resolveFromRequest(request);
    const result = await this.repository.searchAuthorizedPatients({
      hospitalId: identity.hospitalId,
      doctorId: identity.doctor.id,
      search: input.search,
      skip: input.page * input.size,
      take: input.size,
      orderBy: parsePatientSort(input.sort)
    });

    return {
      content: result.content.map(mapDoctorWorkspacePatient),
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

  public async getPatient(request: Request, patientNumber: string) {
    const authorization = await this.patientAuthorization.authorizePatientByNumber(
      request,
      patientNumber
    );
    const patient = await this.repository.findPatientByNumber({
      hospitalId: authorization.hospitalId,
      patientNumber
    });
    if (!patient) {
      throw new NotFoundError("Patient not found");
    }
    await auditService.record(request, "doctor_workspace.patient.read", "patient", patient.id);
    return mapDoctorWorkspacePatient(patient);
  }
}

export const doctorWorkspaceService = new DoctorWorkspaceService();
