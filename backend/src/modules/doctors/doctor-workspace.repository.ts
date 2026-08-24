import type { Prisma } from "@prisma/client";
import { prisma } from "../../database/prisma";
import { LAB_ORDER_ITEM_STATUS, LAB_ORDER_STATUS } from "../laboratory/laboratory.constants";
import type { LabTestCategory } from "../laboratory/laboratory.types";
import { RADIOLOGY_ORDER_STATUS } from "../radiology/radiology.constants";
import type { RadiologyTestCategory } from "../radiology/radiology.types";

export const doctorPatientAccessStatuses = ["scheduled", "confirmed", "checked_in"] as const;

const appointmentInclude = {
  patient: { select: { id: true, patientId: true, firstName: true, lastName: true } },
  doctor: { select: { id: true, doctorCode: true, firstName: true, lastName: true } },
  department: { select: { id: true, name: true } },
  specialization: { select: { id: true, speciality: true } }
} satisfies Prisma.AppointmentInclude;

const patientSelect = {
  id: true,
  hospitalId: true,
  patientId: true,
  firstName: true,
  lastName: true,
  email: true,
  phone: true,
  dateOfBirth: true,
  genderCode: true,
  status: true,
  createdAt: true,
  updatedAt: true
} satisfies Prisma.PatientSelect;

const consultationAppointmentInclude = {
  patient: { select: { id: true, patientId: true, firstName: true, lastName: true } },
  doctor: { select: { id: true, doctorCode: true, firstName: true, lastName: true } }
} satisfies Prisma.AppointmentInclude;

export interface DoctorAuthorizedLabHistoryRecord {
  readonly lineNumber: number;
  readonly status: string;
  readonly testCodeSnapshot: string;
  readonly testNameSnapshot: string;
  readonly categorySnapshot: LabTestCategory;
  readonly labOrder: {
    readonly orderNumber: string;
    readonly status: string;
    readonly orderDate: Date;
  };
  readonly result: {
    readonly resultText: string | null;
    readonly resultJson: Prisma.JsonValue | null;
    readonly abnormalFlag: boolean;
    readonly referenceRange: string | null;
    readonly unit: string | null;
    readonly interpretation: string | null;
    readonly verifiedAt: Date | null;
    readonly publishedAt: Date | null;
  } | null;
}

export interface DoctorAuthorizedRadiologyHistoryRecord {
  readonly lineNumber: number;
  readonly status: string;
  readonly testCodeSnapshot: string;
  readonly testNameSnapshot: string;
  readonly categorySnapshot: RadiologyTestCategory;
  readonly serviceNumberSnapshot: string | null;
  readonly serviceNameSnapshot: string | null;
  readonly serviceCategorySnapshot: string | null;
  readonly radiologyOrder: {
    readonly orderNumber: string;
    readonly status: string;
    readonly orderDate: Date;
  };
  readonly result: {
    readonly resultText: string | null;
    readonly findings: string | null;
    readonly impression: string | null;
    readonly recommendation: string | null;
    readonly approvedAt: Date | null;
    readonly publishedAt: Date | null;
  } | null;
}

export class DoctorWorkspaceRepository {
  public async searchAppointments(input: {
    readonly hospitalId: string;
    readonly doctorId: string;
    readonly appointmentDate?: Date;
    readonly dateFrom?: Date;
    readonly dateTo?: Date;
    readonly status?: string;
    readonly search?: string;
    readonly skip: number;
    readonly take: number;
    readonly orderBy: Prisma.AppointmentOrderByWithRelationInput[];
  }) {
    const where = this.doctorAppointmentWhere(input);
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

  public findAppointmentByNumber(input: {
    readonly hospitalId: string;
    readonly doctorId: string;
    readonly appointmentNumber: string;
  }) {
    return prisma.appointment.findFirst({
      where: {
        hospitalId: input.hospitalId,
        doctorId: input.doctorId,
        appointmentNumber: input.appointmentNumber,
        deletedAt: null
      },
      include: appointmentInclude
    });
  }

  public findPatientByNumber(input: {
    readonly hospitalId: string;
    readonly patientNumber: string;
  }) {
    return prisma.patient.findFirst({
      where: {
        hospitalId: input.hospitalId,
        patientId: input.patientNumber,
        deletedAt: null
      },
      select: patientSelect
    });
  }

  public hasCurrentAppointmentRelationship(input: {
    readonly hospitalId: string;
    readonly doctorId: string;
    readonly patientId: string;
  }) {
    return prisma.appointment.findFirst({
      where: {
        hospitalId: input.hospitalId,
        doctorId: input.doctorId,
        patientId: input.patientId,
        deletedAt: null,
        status: { in: [...doctorPatientAccessStatuses] }
      },
      select: { id: true, appointmentNumber: true, status: true }
    });
  }

  public hasHistoricalClinicalRelationship(input: {
    readonly hospitalId: string;
    readonly doctorId: string;
    readonly patientId: string;
  }) {
    return prisma.$transaction(async (transaction) => {
      const encounter = await transaction.encounter.findFirst({
        where: {
          hospitalId: input.hospitalId,
          doctorId: input.doctorId,
          patientId: input.patientId
        },
        select: { id: true, status: true }
      });
      if (encounter) {
        return { source: "encounter" as const, id: encounter.id, status: encounter.status };
      }

      const medicalRecord = await transaction.medicalRecord.findFirst({
        where: {
          hospitalId: input.hospitalId,
          doctorId: input.doctorId,
          patientId: input.patientId
        },
        select: { id: true, status: true }
      });
      if (medicalRecord) {
        return {
          source: "medical_record" as const,
          id: medicalRecord.id,
          status: medicalRecord.status
        };
      }

      const prescription = await transaction.prescription.findFirst({
        where: {
          hospitalId: input.hospitalId,
          doctorId: input.doctorId,
          patientId: input.patientId,
          deletedAt: null
        },
        select: { id: true, status: true }
      });
      if (prescription) {
        return {
          source: "prescription" as const,
          id: prescription.id,
          status: prescription.status
        };
      }

      return null;
    });
  }

  public findAppointmentForClinicalStart(input: {
    readonly hospitalId: string;
    readonly doctorId: string;
    readonly appointmentNumber: string;
  }) {
    return prisma.appointment.findFirst({
      where: {
        hospitalId: input.hospitalId,
        doctorId: input.doctorId,
        appointmentNumber: input.appointmentNumber,
        deletedAt: null
      },
      include: consultationAppointmentInclude
    });
  }

  public findPrimaryMedicalRecordByEncounter(input: {
    readonly hospitalId: string;
    readonly encounterId: string;
  }) {
    return prisma.medicalRecord.findFirst({
      where: {
        hospitalId: input.hospitalId,
        encounterId: input.encounterId,
        parentRecordId: null
      },
      orderBy: { createdAt: "asc" }
    });
  }

  public findDoctorMedicalRecordById(input: {
    readonly hospitalId: string;
    readonly doctorId: string;
    readonly medicalRecordId: string;
  }) {
    return prisma.medicalRecord.findFirst({
      where: {
        id: input.medicalRecordId,
        hospitalId: input.hospitalId,
        doctorId: input.doctorId
      }
    });
  }

  public async findAuthorizedClinicalHistory(input: {
    readonly hospitalId: string;
    readonly doctorId: string;
    readonly patientId: string;
    readonly skip: number;
    readonly take: number;
  }) {
    const medicalRecordWhere: Prisma.MedicalRecordWhereInput = {
      hospitalId: input.hospitalId,
      doctorId: input.doctorId,
      patientId: input.patientId
    };
    const prescriptionWhere: Prisma.PrescriptionWhereInput = {
      hospitalId: input.hospitalId,
      doctorId: input.doctorId,
      patientId: input.patientId,
      deletedAt: null
    };
    const labHistoryWhere: Prisma.LabOrderItemWhereInput = {
      status: { not: LAB_ORDER_ITEM_STATUS.CANCELLED },
      labOrder: {
        hospitalId: input.hospitalId,
        patientId: input.patientId,
        status: { not: LAB_ORDER_STATUS.CANCELLED },
        deletedAt: null
      }
    };
    const radiologyHistoryWhere: Prisma.RadiologyOrderItemWhereInput = {
      status: { not: RADIOLOGY_ORDER_STATUS.CANCELLED },
      radiologyOrder: {
        hospitalId: input.hospitalId,
        patientId: input.patientId,
        status: { not: RADIOLOGY_ORDER_STATUS.CANCELLED },
        deletedAt: null
      }
    };

    const [
      medicalRecords,
      medicalRecordCount,
      prescriptions,
      prescriptionCount,
      labHistory,
      labHistoryCount,
      radiologyHistory,
      radiologyHistoryCount
    ] =
      await prisma.$transaction([
        prisma.medicalRecord.findMany({
          where: medicalRecordWhere,
          skip: input.skip,
          take: input.take,
          orderBy: { recordDate: "desc" }
        }),
        prisma.medicalRecord.count({ where: medicalRecordWhere }),
        prisma.prescription.findMany({
          where: prescriptionWhere,
          skip: input.skip,
          take: input.take,
          orderBy: { prescribedAt: "desc" },
          include: { items: { orderBy: { lineNumber: "asc" } } }
        }),
        prisma.prescription.count({ where: prescriptionWhere }),
        prisma.labOrderItem.findMany({
          where: labHistoryWhere,
          skip: input.skip,
          take: input.take,
          orderBy: { labOrder: { orderDate: "desc" } },
          select: {
            lineNumber: true,
            status: true,
            testCodeSnapshot: true,
            testNameSnapshot: true,
            categorySnapshot: true,
            labOrder: { select: { orderNumber: true, status: true, orderDate: true } },
            result: {
              select: {
                resultText: true,
                resultJson: true,
                abnormalFlag: true,
                referenceRange: true,
                unit: true,
                interpretation: true,
                verifiedAt: true,
                publishedAt: true
              }
            }
          }
        }),
        prisma.labOrderItem.count({ where: labHistoryWhere }),
        prisma.radiologyOrderItem.findMany({
          where: radiologyHistoryWhere,
          skip: input.skip,
          take: input.take,
          orderBy: { radiologyOrder: { orderDate: "desc" } },
          select: {
            lineNumber: true,
            status: true,
            testCodeSnapshot: true,
            testNameSnapshot: true,
            categorySnapshot: true,
            serviceNumberSnapshot: true,
            serviceNameSnapshot: true,
            serviceCategorySnapshot: true,
            radiologyOrder: { select: { orderNumber: true, status: true, orderDate: true } },
            result: {
              select: {
                resultText: true,
                findings: true,
                impression: true,
                recommendation: true,
                approvedAt: true,
                publishedAt: true
              }
            }
          }
        }),
        prisma.radiologyOrderItem.count({ where: radiologyHistoryWhere })
      ]);

    return {
      medicalRecords,
      medicalRecordCount,
      prescriptions,
      prescriptionCount,
      labHistory: labHistory as readonly DoctorAuthorizedLabHistoryRecord[],
      labHistoryCount,
      radiologyHistory: radiologyHistory as readonly DoctorAuthorizedRadiologyHistoryRecord[],
      radiologyHistoryCount
    };
  }

  public async searchAuthorizedPatients(input: {
    readonly hospitalId: string;
    readonly doctorId: string;
    readonly search?: string;
    readonly skip: number;
    readonly take: number;
    readonly orderBy: Prisma.PatientOrderByWithRelationInput[];
  }) {
    const where: Prisma.PatientWhereInput = {
      hospitalId: input.hospitalId,
      deletedAt: null,
      appointments: {
        some: {
          hospitalId: input.hospitalId,
          doctorId: input.doctorId,
          deletedAt: null,
          status: { in: [...doctorPatientAccessStatuses] }
        }
      },
      ...(input.search
        ? {
            OR: [
              { patientId: { contains: input.search, mode: "insensitive" } },
              { firstName: { contains: input.search, mode: "insensitive" } },
              { lastName: { contains: input.search, mode: "insensitive" } },
              { phone: { contains: input.search } },
              { email: { contains: input.search, mode: "insensitive" } }
            ]
          }
        : {})
    };
    const [content, totalElements] = await prisma.$transaction([
      prisma.patient.findMany({
        where,
        skip: input.skip,
        take: input.take,
        orderBy: input.orderBy,
        select: patientSelect
      }),
      prisma.patient.count({ where })
    ]);
    return { content, totalElements };
  }

  private doctorAppointmentWhere(input: {
    readonly hospitalId: string;
    readonly doctorId: string;
    readonly appointmentDate?: Date;
    readonly dateFrom?: Date;
    readonly dateTo?: Date;
    readonly status?: string;
    readonly search?: string;
  }): Prisma.AppointmentWhereInput {
    return {
      hospitalId: input.hospitalId,
      doctorId: input.doctorId,
      deletedAt: null,
      appointmentDate: input.appointmentDate
        ? input.appointmentDate
        : input.dateFrom || input.dateTo
          ? { gte: input.dateFrom, lte: input.dateTo }
          : undefined,
      status: input.status,
      ...(input.search
        ? {
            OR: [
              { appointmentNumber: { contains: input.search, mode: "insensitive" } },
              { reason: { contains: input.search, mode: "insensitive" } },
              { patient: { patientId: { contains: input.search, mode: "insensitive" } } },
              { patient: { firstName: { contains: input.search, mode: "insensitive" } } },
              { patient: { lastName: { contains: input.search, mode: "insensitive" } } }
            ]
          }
        : {})
    };
  }
}
