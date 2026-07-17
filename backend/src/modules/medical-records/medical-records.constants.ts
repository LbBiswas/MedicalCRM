export const ENCOUNTER_STATUS = {
  OPEN: "open",
  CLOSED: "closed",
  CANCELLED: "cancelled"
} as const;

export const MEDICAL_RECORD_STATUS = {
  DRAFT: "draft",
  IN_PROGRESS: "in_progress",
  COMPLETED: "completed",
  LOCKED: "locked",
  AMENDED: "amended"
} as const;

export const RECORD_TYPE = {
  OPD: "opd",
  EMERGENCY: "emergency"
} as const;

export const ENCOUNTER_TYPE = {
  OPD: "opd",
  EMERGENCY: "emergency"
} as const;

export const MEDICAL_RECORD_LIMITS = {
  DIAGNOSIS_MAX_LENGTH: 8000,
  TREATMENT_MAX_LENGTH: 8000,
  NOTES_MAX_LENGTH: 8000,
  CHIEF_COMPLAINT_MAX_LENGTH: 2000
} as const;
