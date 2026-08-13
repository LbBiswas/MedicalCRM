import type { Prisma, PrismaClient } from "@prisma/client";
import { prisma } from "../../database/prisma";

const patientContextSelect = {
  patientId: true,
  firstName: true,
  lastName: true,
  phone: true,
  dateOfBirth: true,
  genderCode: true,
  status: true
} satisfies Prisma.PatientSelect;

const appointmentContextInclude = {
  doctor: {
    select: {
      doctorCode: true,
      firstName: true,
      lastName: true,
      specializations: {
        include: { specialization: { select: { speciality: true } } }
      }
    }
  },
  department: { select: { deptCode: true, name: true } }
} satisfies Prisma.AppointmentInclude;

const encounterContextInclude = {
  doctor: {
    select: {
      doctorCode: true,
      firstName: true,
      lastName: true,
      department: { select: { deptCode: true, name: true } },
      specializations: {
        include: { specialization: { select: { speciality: true } } }
      }
    }
  },
  appointment: {
    select: {
      appointmentNumber: true,
      appointmentDate: true,
      appointmentTime: true,
      status: true,
      department: { select: { deptCode: true, name: true } }
    }
  }
} satisfies Prisma.EncounterInclude;

export type HospitalContextPatientRecord = Prisma.PatientGetPayload<{
  select: typeof patientContextSelect;
}>;

export type HospitalContextAppointmentRecord = Prisma.AppointmentGetPayload<{
  include: typeof appointmentContextInclude;
}>;

export type HospitalContextEncounterRecord = Prisma.EncounterGetPayload<{
  include: typeof encounterContextInclude;
}>;

export interface HospitalContextRepositoryResult {
  readonly patient: HospitalContextPatientRecord | null;
  readonly appointment: HospitalContextAppointmentRecord | null;
  readonly encounter: HospitalContextEncounterRecord | null;
}

export class HospitalContextRepository {
  public constructor(private readonly client: PrismaClient = prisma) {}

  public async findPatientContext(input: {
    readonly hospitalId: string;
    readonly patientId: string;
  }): Promise<HospitalContextRepositoryResult> {
    const [patient, appointment, encounter] = await this.client.$transaction([
      this.client.patient.findFirst({
        where: { id: input.patientId, hospitalId: input.hospitalId, deletedAt: null },
        select: patientContextSelect
      }),
      this.client.appointment.findFirst({
        where: { patientId: input.patientId, hospitalId: input.hospitalId, deletedAt: null },
        include: appointmentContextInclude,
        orderBy: [{ appointmentDate: "desc" }, { appointmentTime: "desc" }]
      }),
      this.client.encounter.findFirst({
        where: { patientId: input.patientId, hospitalId: input.hospitalId },
        include: encounterContextInclude,
        orderBy: { startedAt: "desc" }
      })
    ]);

    return { patient, appointment, encounter };
  }
}

export const hospitalContextRepository = new HospitalContextRepository();
