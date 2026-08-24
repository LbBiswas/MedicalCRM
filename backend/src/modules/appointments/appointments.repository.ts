import type { Prisma } from "@prisma/client";
import { prisma } from "../../database/prisma";
import type { AuditLogInput } from "../audit/audit.repository";

const appointmentInclude = {
  patient: { select: { id: true, patientId: true, firstName: true, lastName: true } },
  doctor: { select: { id: true, doctorCode: true, firstName: true, lastName: true } },
  department: { select: { id: true, name: true } },
  specialization: { select: { id: true, speciality: true } }
} satisfies Prisma.AppointmentInclude;

const activeSlotStatuses = ["cancelled", "no_show"];

export class AppointmentsRepository {
  public async search(input: {
    readonly hospitalId: string;
    readonly patientId?: string;
    readonly appointmentDate?: Date;
    readonly status?: string;
    readonly search?: string;
    readonly skip: number;
    readonly take: number;
    readonly orderBy: Prisma.AppointmentOrderByWithRelationInput;
  }) {
    const where: Prisma.AppointmentWhereInput = {
      hospitalId: input.hospitalId,
      patientId: input.patientId,
      deletedAt: null,
      appointmentDate: input.appointmentDate,
      status: input.status,
      ...(input.search
        ? {
            OR: [
              { appointmentNumber: { contains: input.search, mode: "insensitive" } },
              { reason: { contains: input.search, mode: "insensitive" } },
              { patient: { patientId: { contains: input.search, mode: "insensitive" } } },
              { patient: { firstName: { contains: input.search, mode: "insensitive" } } },
              { patient: { lastName: { contains: input.search, mode: "insensitive" } } },
              { doctor: { firstName: { contains: input.search, mode: "insensitive" } } },
              { doctor: { lastName: { contains: input.search, mode: "insensitive" } } }
            ]
          }
        : {})
    };
    const [content, totalElements] = await prisma.$transaction([
      prisma.appointment.findMany({
        where,
        skip: input.skip,
        take: input.take,
        orderBy: input.orderBy,
        include: appointmentInclude
      }),
      prisma.appointment.count({ where })
    ]);
    return { content, totalElements };
  }

  public findById(hospitalId: string, id: string) {
    return prisma.appointment.findFirst({
      where: { id, hospitalId, deletedAt: null },
      include: appointmentInclude
    });
  }

  public findByAppointmentNumber(hospitalId: string, appointmentNumber: string) {
    return prisma.appointment.findFirst({
      where: { appointmentNumber, hospitalId, deletedAt: null },
      include: appointmentInclude
    });
  }

  public findPatient(hospitalId: string, patientId: string) {
    return prisma.patient.findFirst({
      where: { id: patientId, hospitalId, deletedAt: null },
      select: { id: true }
    });
  }

  public findDoctor(hospitalId: string, doctorId: string) {
    return prisma.doctorProfile.findFirst({
      where: { id: doctorId, hospitalId, deletedAt: null },
      select: { id: true, active: true, departmentId: true }
    });
  }

  public findDepartment(hospitalId: string, departmentId: string) {
    return prisma.department.findFirst({
      where: { id: departmentId, hospitalId, deletedAt: null },
      select: { id: true }
    });
  }

  public findSpecialization(hospitalId: string, specializationId: string) {
    return prisma.specialization.findFirst({
      where: { id: specializationId, hospitalId },
      select: { id: true }
    });
  }

  public findSlotConflict(input: {
    readonly hospitalId: string;
    readonly doctorId: string;
    readonly appointmentDate: Date;
    readonly appointmentTime: Date;
    readonly excludeId?: string;
  }) {
    return prisma.appointment.findFirst({
      where: {
        hospitalId: input.hospitalId,
        doctorId: input.doctorId,
        appointmentDate: input.appointmentDate,
        appointmentTime: input.appointmentTime,
        deletedAt: null,
        status: { notIn: activeSlotStatuses },
        id: input.excludeId ? { not: input.excludeId } : undefined
      },
      select: { id: true, appointmentNumber: true }
    });
  }

  public findPatientChargeBySourceReference(hospitalId: string, sourceReference: string) {
    return prisma.patientCharge.findFirst({
      where: {
        hospitalId,
        sourceModule: "APPOINTMENT",
        sourceReference,
        deletedAt: null
      },
      select: { id: true, chargeNumber: true, sourceReference: true }
    });
  }

  public findActiveBillingConfigurations(
    hospitalId: string,
    configurationCodes: readonly string[]
  ) {
    const today = new Date();
    return prisma.billingConfiguration.findMany({
      where: {
        hospitalId,
        configurationCode: { in: [...configurationCodes] },
        status: "ACTIVE",
        OR: [{ effectiveFrom: null }, { effectiveFrom: { lte: today } }],
        AND: [{ OR: [{ effectiveTo: null }, { effectiveTo: { gte: today } }] }]
      },
      orderBy: [{ effectiveFrom: "desc" }, { updatedAt: "desc" }]
    });
  }

  public async hasUnfinishedClinicalWork(input: {
    readonly hospitalId: string;
    readonly appointmentId: string;
  }): Promise<boolean> {
    const count = await prisma.medicalRecord.count({
      where: {
        hospitalId: input.hospitalId,
        appointmentId: input.appointmentId,
        parentRecordId: null,
        status: { in: ["draft", "in_progress"] }
      }
    });
    return count > 0;
  }

  public findApprovedBillingServiceVersion(hospitalId: string, serviceVersionId: string) {
    const today = new Date();
    return prisma.billingServiceVersion.findFirst({
      where: {
        id: serviceVersionId,
        approvalStatus: "APPROVED",
        effectiveFrom: { lte: today },
        OR: [{ effectiveTo: null }, { effectiveTo: { gte: today } }],
        service: {
          hospitalId,
          status: "ACTIVE",
          deletedAt: null
        }
      },
      select: { id: true }
    });
  }

  public findLastAppointmentNumber(hospitalId: string, prefix?: string) {
    return prisma.appointment.findFirst({
      where: {
        hospitalId,
        appointmentNumber: prefix ? { startsWith: prefix } : undefined
      },
      orderBy: { appointmentNumber: "desc" },
      select: { appointmentNumber: true }
    });
  }

  public createWithAudit(input: {
    readonly data: Prisma.AppointmentCreateInput;
    readonly audit: AuditLogInput;
  }) {
    return prisma.$transaction(async (transaction) => {
      const appointment = await transaction.appointment.create({
        data: input.data,
        include: appointmentInclude
      });
      await transaction.auditLog.create({
        data: {
          requestId: input.audit.requestId,
          correlationId: input.audit.correlationId,
          actorUserId: input.audit.actorUserId,
          hospitalId: input.audit.hospitalId,
          action: input.audit.action,
          resourceType: input.audit.resourceType,
          resourceId: appointment.id,
          metadata: (input.audit.metadata ?? {}) as Prisma.InputJsonObject,
          ipAddress: input.audit.ipAddress,
          userAgent: input.audit.userAgent
        }
      });
      return appointment;
    });
  }

  public update(id: string, data: Prisma.AppointmentUpdateInput) {
    return prisma.appointment.update({ where: { id }, data, include: appointmentInclude });
  }

  public countByDate(hospitalId: string, appointmentDate: Date, status?: string) {
    return prisma.appointment.count({
      where: { hospitalId, appointmentDate, status, deletedAt: null }
    });
  }

  public statusCountsByMonth(hospitalId: string, startDate: Date, endDate: Date) {
    return prisma.appointment.groupBy({
      by: ["status"],
      where: {
        hospitalId,
        deletedAt: null,
        appointmentDate: { gte: startDate, lt: endDate }
      },
      _count: { status: true }
    });
  }
}
