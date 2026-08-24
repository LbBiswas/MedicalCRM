import type { Prisma } from "@prisma/client";
import type { Request } from "express";
import { ConflictError, NotFoundError, BusinessRuleError } from "../../shared/errors/app-error";
import { auditService } from "../audit/audit.service";
import {
  appointmentConsultationChargeAutomationService,
  type AppointmentConsultationChargeAutomationService
} from "./appointments-consultation-charge.service";
import { mapAppointment } from "./appointments.mapper";
import { AppointmentsRepository } from "./appointments.repository";
import { assertAppointmentStatusTransition } from "./appointments.policy";
import type {
  AppointmentCancelInput,
  AppointmentRegisterInput,
  AppointmentSearchInput,
  AppointmentStatus,
  AppointmentUpdateInput
} from "./appointments.validators";

const APPOINTMENT_PREFIX = "VIS";

function toDateOnly(value: string): Date {
  return new Date(`${value}T00:00:00.000Z`);
}

function toTime(value: string): Date {
  const normalized = value.length === 5 ? `${value}:00` : value;
  return new Date(`1970-01-01T${normalized}.000Z`);
}

function parseSort(sort: readonly string[]): Prisma.AppointmentOrderByWithRelationInput {
  const [field = "appointmentTime", direction = "asc"] = (sort[0] ?? "appointmentTime,asc").split(
    ","
  );
  const sortDirection = direction.toLowerCase() === "desc" ? "desc" : "asc";
  const allowedFields: Record<string, keyof Prisma.AppointmentOrderByWithRelationInput> = {
    appointmentTime: "appointmentTime",
    appointmentDate: "appointmentDate",
    createdAt: "createdAt",
    updatedAt: "updatedAt",
    status: "status",
    appointmentNumber: "appointmentNumber"
  };
  return { [allowedFields[field] ?? "appointmentTime"]: sortDirection };
}

function nextAppointmentNumber(previous?: string): string {
  const year = new Date().getUTCFullYear().toString();
  const prefix = `${APPOINTMENT_PREFIX}${year}`;
  const previousSequence = previous?.startsWith(prefix)
    ? Number.parseInt(previous.slice(prefix.length), 10)
    : 0;
  const sequence = Number.isFinite(previousSequence) ? previousSequence + 1 : 1;
  return `${prefix}${sequence.toString().padStart(6, "0")}`;
}

function appointmentNumberPrefix(): string {
  return `${APPOINTMENT_PREFIX}${new Date().getUTCFullYear().toString()}`;
}

function monthBounds(year: number, month: number): { startDate: Date; endDate: Date } {
  return {
    startDate: new Date(Date.UTC(year, month - 1, 1)),
    endDate: new Date(Date.UTC(year, month, 1))
  };
}

export class AppointmentsService {
  public constructor(
    private readonly appointmentsRepository = new AppointmentsRepository(),
    private readonly consultationChargeAutomation: Pick<
      AppointmentConsultationChargeAutomationService,
      "provisionForConfirmedAppointment"
    > = appointmentConsultationChargeAutomationService
  ) {}

  public async search(input: AppointmentSearchInput) {
    const result = await this.appointmentsRepository.search({
      hospitalId: input.hospitalId,
      patientId: input.patientId,
      appointmentDate: input.appointmentDate ? toDateOnly(input.appointmentDate) : undefined,
      status: input.status,
      search: input.search,
      skip: input.page * input.size,
      take: input.size,
      orderBy: parseSort(input.sort)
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

  public async get(request: Request, id: string) {
    const appointment = await this.appointmentsRepository.findById(
      request.context.hospital?.id ?? "",
      id
    );
    if (!appointment) throw new NotFoundError("Appointment not found");
    await auditService.record(request, "appointments.read", "appointment", id);
    return mapAppointment(appointment);
  }

  public async getByNumber(request: Request, appointmentNumber: string) {
    const hospitalId = request.context.hospital?.id ?? "";
    const appointment = await this.appointmentsRepository.findByAppointmentNumber(
      hospitalId,
      appointmentNumber
    );
    if (!appointment) throw new NotFoundError("Appointment not found");
    await auditService.record(
      request,
      "appointments.read_by_number",
      "appointment",
      appointment.id
    );
    return mapAppointment(appointment);
  }

  public async register(request: Request, input: AppointmentRegisterInput) {
    const hospitalId = request.context.hospital?.id ?? input.hospitalId;
    await this.validateReferences(hospitalId, input);
    const appointmentDate = toDateOnly(input.appointmentDate);
    const appointmentTime = toTime(input.appointmentTime);
    await this.ensureSlotAvailable({
      hospitalId,
      doctorId: input.doctorId,
      appointmentDate,
      appointmentTime
    });

    const lastAppointment = await this.appointmentsRepository.findLastAppointmentNumber(
      hospitalId,
      appointmentNumberPrefix()
    );
    const appointmentNumber = nextAppointmentNumber(lastAppointment?.appointmentNumber);

    const appointment = await this.appointmentsRepository.createWithAudit({
      data: {
        hospital: { connect: { id: hospitalId } },
        patient: { connect: { id: input.patientId } },
        doctor: { connect: { id: input.doctorId } },
        department: input.departmentId ? { connect: { id: input.departmentId } } : undefined,
        specialization: input.specializationId
          ? { connect: { id: input.specializationId } }
          : undefined,
        appointmentNumber,
        appointmentDate,
        appointmentTime,
        durationMinutes: input.durationMinutes,
        status: input.appointmentStatusCode,
        reason: input.chiefComplaint ?? input.reason,
        notes: input.notes
      },
      audit: {
        requestId: request.context.requestId,
        correlationId: request.context.correlationId,
        actorUserId: request.context.user?.id,
        hospitalId,
        action: "appointments.create",
        resourceType: "appointment",
        ipAddress: request.ip,
        userAgent: request.get("user-agent")
      }
    });
    return mapAppointment(appointment);
  }

  public async update(request: Request, id: string, input: AppointmentUpdateInput) {
    const hospitalId = request.context.hospital?.id ?? "";
    const existing = await this.appointmentsRepository.findById(hospitalId, id);
    if (!existing) throw new NotFoundError("Appointment not found");

    const nextStatus = input.status ?? input.appointmentStatusCode;
    const shouldProvisionConsultationCharge =
      nextStatus === "confirmed" && existing.status !== "confirmed";
    if (nextStatus) {
      assertAppointmentStatusTransition(existing.status as AppointmentStatus, nextStatus);
    }
    if (nextStatus === "completed") {
      await this.ensureClinicalWorkComplete(hospitalId, id);
    }

    const merged = {
      patientId: input.patientId ?? existing.patientId,
      doctorId: input.doctorId ?? existing.doctorId,
      departmentId: input.departmentId ?? existing.departmentId ?? undefined,
      specializationId: input.specializationId ?? existing.specializationId ?? undefined
    };
    await this.validateReferences(hospitalId, merged);

    const appointmentDate = input.appointmentDate
      ? toDateOnly(input.appointmentDate)
      : existing.appointmentDate;
    const appointmentTime = input.appointmentTime
      ? toTime(input.appointmentTime)
      : existing.appointmentTime;
    if (input.doctorId || input.appointmentDate || input.appointmentTime) {
      await this.ensureSlotAvailable({
        hospitalId,
        doctorId: merged.doctorId,
        appointmentDate,
        appointmentTime,
        excludeId: id
      });
    }

    const appointment = await this.appointmentsRepository.update(id, {
      patient: input.patientId ? { connect: { id: input.patientId } } : undefined,
      doctor: input.doctorId ? { connect: { id: input.doctorId } } : undefined,
      department: input.departmentId ? { connect: { id: input.departmentId } } : undefined,
      specialization: input.specializationId
        ? { connect: { id: input.specializationId } }
        : undefined,
      appointmentDate: input.appointmentDate ? appointmentDate : undefined,
      appointmentTime: input.appointmentTime ? appointmentTime : undefined,
      durationMinutes: input.durationMinutes,
      status: nextStatus,
      reason: input.chiefComplaint ?? input.reason,
      notes: input.notes
    });
    await auditService.record(request, "appointments.update", "appointment", id);
    if (shouldProvisionConsultationCharge) {
      await this.consultationChargeAutomation.provisionForConfirmedAppointment(
        {
          hospitalId,
          actorUserId: request.context.user?.id ?? "",
          requestId: request.context.requestId,
          correlationId: request.context.correlationId
        },
        appointment
      );
    }
    return mapAppointment(appointment);
  }

  public async cancel(request: Request, id: string, input: AppointmentCancelInput) {
    const hospitalId = request.context.hospital?.id ?? "";
    const existing = await this.appointmentsRepository.findById(hospitalId, id);
    if (!existing) throw new NotFoundError("Appointment not found");
    assertAppointmentStatusTransition(existing.status as AppointmentStatus, "cancelled");
    const appointment = await this.appointmentsRepository.update(id, {
      status: "cancelled",
      cancellationReason: input.cancellationReason,
      cancelledAt: new Date(),
      canceller: request.context.user?.id ? { connect: { id: request.context.user.id } } : undefined
    });
    await auditService.record(request, "appointments.cancel", "appointment", id);
    return mapAppointment(appointment);
  }

  public async countByDate(hospitalId: string, date: string) {
    return { count: await this.appointmentsRepository.countByDate(hospitalId, toDateOnly(date)) };
  }

  public async countByDateAndStatus(hospitalId: string, date: string, status: AppointmentStatus) {
    return {
      count: await this.appointmentsRepository.countByDate(hospitalId, toDateOnly(date), status)
    };
  }

  public async statusCountsByMonth(hospitalId: string, year: number, month: number) {
    const bounds = monthBounds(year, month);
    const counts = await this.appointmentsRepository.statusCountsByMonth(
      hospitalId,
      bounds.startDate,
      bounds.endDate
    );
    return counts.reduce<Record<string, number>>((accumulator, item) => {
      accumulator[item.status] = item._count.status;
      return accumulator;
    }, {});
  }

  private async validateReferences(
    hospitalId: string,
    input: {
      readonly patientId: string;
      readonly doctorId: string;
      readonly departmentId?: string;
      readonly specializationId?: string;
    }
  ): Promise<void> {
    const [patient, doctor, department, specialization] = await Promise.all([
      this.appointmentsRepository.findPatient(hospitalId, input.patientId),
      this.appointmentsRepository.findDoctor(hospitalId, input.doctorId),
      input.departmentId
        ? this.appointmentsRepository.findDepartment(hospitalId, input.departmentId)
        : Promise.resolve({ id: undefined }),
      input.specializationId
        ? this.appointmentsRepository.findSpecialization(hospitalId, input.specializationId)
        : Promise.resolve({ id: undefined })
    ]);
    if (!patient) throw new NotFoundError("Patient not found");
    if (!doctor) throw new NotFoundError("Doctor not found");
    if (!doctor.active) throw new BusinessRuleError("Inactive doctors cannot receive appointments");
    if (input.departmentId && !department) throw new NotFoundError("Department not found");
    if (input.specializationId && !specialization)
      throw new NotFoundError("Specialization not found");
  }

  private async ensureSlotAvailable(input: {
    readonly hospitalId: string;
    readonly doctorId: string;
    readonly appointmentDate: Date;
    readonly appointmentTime: Date;
    readonly excludeId?: string;
  }): Promise<void> {
    const conflict = await this.appointmentsRepository.findSlotConflict(input);
    if (conflict)
      throw new ConflictError(`Appointment slot already booked by ${conflict.appointmentNumber}`);
  }

  private async ensureClinicalWorkComplete(hospitalId: string, appointmentId: string): Promise<void> {
    const hasUnfinishedClinicalWork =
      await this.appointmentsRepository.hasUnfinishedClinicalWork({
        hospitalId,
        appointmentId
      });
    if (hasUnfinishedClinicalWork) {
      throw new BusinessRuleError("Appointment completion blocked by unfinished clinical work");
    }
  }
}

export const appointmentsService = new AppointmentsService();
