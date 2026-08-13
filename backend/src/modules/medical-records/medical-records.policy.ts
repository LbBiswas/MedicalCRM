import { ENCOUNTER_STATUS, MEDICAL_RECORD_STATUS } from "./medical-records.constants";
import type { EncounterStatus, MedicalRecordStatus } from "./medical-records.types";

export class EncounterPolicy {
  public canTransition(currentStatus: EncounterStatus, nextStatus: EncounterStatus): boolean {
    if (currentStatus === nextStatus) return true;
    if (currentStatus === ENCOUNTER_STATUS.OPEN) {
      return nextStatus === ENCOUNTER_STATUS.CLOSED || nextStatus === ENCOUNTER_STATUS.CANCELLED;
    }
    return false;
  }
}

export class MedicalRecordPolicy {
  public canTransition(
    currentStatus: MedicalRecordStatus,
    nextStatus: MedicalRecordStatus
  ): boolean {
    if (currentStatus === nextStatus) return true;
    const allowed: Record<MedicalRecordStatus, readonly MedicalRecordStatus[]> = {
      draft: [MEDICAL_RECORD_STATUS.IN_PROGRESS, MEDICAL_RECORD_STATUS.COMPLETED],
      in_progress: [MEDICAL_RECORD_STATUS.COMPLETED],
      completed: [MEDICAL_RECORD_STATUS.LOCKED],
      locked: [MEDICAL_RECORD_STATUS.AMENDED],
      amended: []
    };
    return allowed[currentStatus].includes(nextStatus);
  }
}

export class LockPolicy {
  public canLock(status: MedicalRecordStatus, lockedAt?: Date | null): boolean {
    return status === MEDICAL_RECORD_STATUS.COMPLETED && !lockedAt;
  }
}

export class AmendmentPolicy {
  public canAmend(status: MedicalRecordStatus, lockedAt?: Date | null): boolean {
    return status === MEDICAL_RECORD_STATUS.LOCKED && Boolean(lockedAt);
  }
}

export const encounterPolicy = new EncounterPolicy();
export const medicalRecordPolicy = new MedicalRecordPolicy();
export const lockPolicy = new LockPolicy();
export const amendmentPolicy = new AmendmentPolicy();
