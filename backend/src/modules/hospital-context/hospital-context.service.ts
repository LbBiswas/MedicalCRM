import { NotFoundError } from "../../shared/errors/app-error";
import {
  hospitalContextRepository,
  type HospitalContextAppointmentRecord,
  type HospitalContextEncounterRecord,
  type HospitalContextRepository,
  type HospitalContextRepositoryResult
} from "./hospital-context.repository";
import type { HospitalContextInput, HospitalContextReadModel } from "./hospital-context.types";

const HOSPITAL_CONTEXT_GAPS = [
  "Dedicated Visit model is not present; visit context is derived from latest appointment when available.",
  "Admission/IPD model is not present.",
  "Room model is not present.",
  "Bed model is not present.",
  "Discharge status is unavailable until Admission/IPD ownership exists."
] as const;

function isoDate(value: Date | null | undefined): string | null {
  return value ? value.toISOString() : null;
}

function displayName(
  firstName: string | null | undefined,
  lastName: string | null | undefined
): string {
  return [firstName, lastName].filter(Boolean).join(" ") || "Not available";
}

function firstSpecialization(
  record:
    | HospitalContextAppointmentRecord["doctor"]
    | NonNullable<HospitalContextEncounterRecord["doctor"]>
): string | null {
  return record.specializations[0]?.specialization.speciality ?? null;
}

function appointmentVisitType(appointment: HospitalContextAppointmentRecord | null): string | null {
  return appointment ? "OPD" : null;
}

function isCurrentStatus(status: string | null | undefined): boolean {
  const normalized = status?.toLowerCase();
  return (
    normalized === "scheduled" ||
    normalized === "checked_in" ||
    normalized === "open" ||
    normalized === "in_progress"
  );
}

function departmentFromContext(
  appointment: HospitalContextAppointmentRecord | null,
  encounter: HospitalContextEncounterRecord | null
): { readonly code: string | null; readonly name: string | null; readonly current: boolean } {
  const encounterDepartment = encounter?.doctor?.department ?? encounter?.appointment?.department;
  const appointmentDepartment = appointment?.department;
  const department = encounterDepartment ?? appointmentDepartment ?? null;
  return {
    code: department?.deptCode ?? null,
    name: department?.name ?? null,
    current: Boolean(department)
  };
}

function doctorFromContext(
  appointment: HospitalContextAppointmentRecord | null,
  encounter: HospitalContextEncounterRecord | null
) {
  const doctor = encounter?.doctor ?? appointment?.doctor ?? null;
  return {
    doctorBusinessId: doctor?.doctorCode ?? null,
    doctorDisplayName: doctor ? displayName(doctor.firstName, doctor.lastName) : null,
    specialization: doctor ? firstSpecialization(doctor) : null,
    currentAssignment: Boolean(doctor)
  };
}

export class HospitalContextService {
  public constructor(
    private readonly repository: Pick<
      HospitalContextRepository,
      "findPatientContext"
    > = hospitalContextRepository
  ) {}

  public async getPatientContext(input: HospitalContextInput): Promise<HospitalContextReadModel> {
    const context = await this.repository.findPatientContext(input);
    if (!context.patient) throw new NotFoundError("Patient not found");
    return mapHospitalContext(context);
  }
}

export function mapHospitalContext(
  context: HospitalContextRepositoryResult
): HospitalContextReadModel {
  if (!context.patient) throw new NotFoundError("Patient not found");

  const appointment = context.appointment;
  const encounter = context.encounter;
  const doctor = doctorFromContext(appointment, encounter);
  const department = departmentFromContext(appointment, encounter);

  return {
    patient: {
      patientNumber: context.patient.patientId,
      displayName: displayName(context.patient.firstName, context.patient.lastName),
      phone: context.patient.phone,
      dateOfBirth: context.patient.dateOfBirth.toISOString(),
      genderCode: context.patient.genderCode,
      patientStatus: context.patient.status
    },
    visit: {
      visitNumber: appointment?.appointmentNumber ?? null,
      visitType: appointmentVisitType(appointment),
      visitStatus: appointment?.status ?? null,
      visitDate: isoDate(appointment?.appointmentDate),
      currentVisit: isCurrentStatus(appointment?.status),
      visitBusinessIdentifier: appointment?.appointmentNumber ?? null
    },
    admission: {
      admissionNumber: null,
      admissionStatus: null,
      admissionDate: null,
      expectedDischarge: null,
      actualDischarge: null,
      admissionType: null
    },
    encounter: {
      encounterNumber: encounter?.encounterNumber ?? null,
      encounterType: encounter?.encounterType ?? null,
      encounterStatus: encounter?.status ?? null,
      currentEncounter: isCurrentStatus(encounter?.status),
      encounterDate: isoDate(encounter?.startedAt)
    },
    doctor,
    department: {
      departmentCode: department.code,
      departmentName: department.name,
      currentDepartment: department.current,
      transferStatus: null
    },
    roomBed: {
      ward: null,
      roomNumber: null,
      bedNumber: null,
      bedStatus: null
    },
    ownership: {
      visit: "Hospital Context",
      admission: "Admission/IPD",
      encounter: "Clinical Encounter",
      doctor: "Doctor",
      department: "Department",
      room: "Admission/IPD",
      bed: "Admission/IPD",
      patientStatus: "Patient Registration",
      dischargeStatus: "Admission/IPD"
    },
    gaps: HOSPITAL_CONTEXT_GAPS
  };
}

export const hospitalContextService = new HospitalContextService();
