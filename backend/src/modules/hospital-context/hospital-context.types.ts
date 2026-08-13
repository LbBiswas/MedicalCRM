export interface HospitalContextInput {
  readonly hospitalId: string;
  readonly patientId: string;
}

export interface HospitalContextPatient {
  readonly patientNumber: string;
  readonly displayName: string;
  readonly phone: string;
  readonly dateOfBirth: string;
  readonly genderCode: string;
  readonly patientStatus: string;
}

export interface HospitalVisitContext {
  readonly visitNumber: string | null;
  readonly visitType: string | null;
  readonly visitStatus: string | null;
  readonly visitDate: string | null;
  readonly currentVisit: boolean;
  readonly visitBusinessIdentifier: string | null;
}

export interface HospitalAdmissionContext {
  readonly admissionNumber: string | null;
  readonly admissionStatus: string | null;
  readonly admissionDate: string | null;
  readonly expectedDischarge: string | null;
  readonly actualDischarge: string | null;
  readonly admissionType: string | null;
}

export interface HospitalEncounterContext {
  readonly encounterNumber: string | null;
  readonly encounterType: string | null;
  readonly encounterStatus: string | null;
  readonly currentEncounter: boolean;
  readonly encounterDate: string | null;
}

export interface HospitalDoctorContext {
  readonly doctorBusinessId: string | null;
  readonly doctorDisplayName: string | null;
  readonly specialization: string | null;
  readonly currentAssignment: boolean;
}

export interface HospitalDepartmentContext {
  readonly departmentCode: string | null;
  readonly departmentName: string | null;
  readonly currentDepartment: boolean;
  readonly transferStatus: string | null;
}

export interface HospitalRoomBedContext {
  readonly ward: string | null;
  readonly roomNumber: string | null;
  readonly bedNumber: string | null;
  readonly bedStatus: string | null;
}

export interface HospitalContextReadModel {
  readonly patient: HospitalContextPatient;
  readonly visit: HospitalVisitContext;
  readonly admission: HospitalAdmissionContext;
  readonly encounter: HospitalEncounterContext;
  readonly doctor: HospitalDoctorContext;
  readonly department: HospitalDepartmentContext;
  readonly roomBed: HospitalRoomBedContext;
  readonly ownership: {
    readonly visit: "Hospital Context";
    readonly admission: "Admission/IPD";
    readonly encounter: "Clinical Encounter";
    readonly doctor: "Doctor";
    readonly department: "Department";
    readonly room: "Admission/IPD";
    readonly bed: "Admission/IPD";
    readonly patientStatus: "Patient Registration";
    readonly dischargeStatus: "Admission/IPD";
  };
  readonly gaps: readonly string[];
}
