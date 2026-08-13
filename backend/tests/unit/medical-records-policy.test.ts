import {
  amendmentPolicy,
  encounterPolicy,
  lockPolicy,
  medicalRecordPolicy
} from "../../src/modules/medical-records/medical-records.policy";
import {
  ENCOUNTER_STATUS,
  MEDICAL_RECORD_STATUS,
  RECORD_TYPE
} from "../../src/modules/medical-records/medical-records.constants";

describe("Sprint 4A medical record enums and policies", () => {
  it("defines approved record types without IPD", () => {
    expect(Object.values(RECORD_TYPE)).toEqual(["opd", "emergency"]);
  });

  it("allows approved encounter status foundation transitions", () => {
    expect(encounterPolicy.canTransition(ENCOUNTER_STATUS.OPEN, ENCOUNTER_STATUS.CLOSED)).toBe(
      true
    );
    expect(encounterPolicy.canTransition(ENCOUNTER_STATUS.CLOSED, ENCOUNTER_STATUS.OPEN)).toBe(
      false
    );
  });

  it("allows approved medical record lifecycle transitions", () => {
    expect(
      medicalRecordPolicy.canTransition(
        MEDICAL_RECORD_STATUS.DRAFT,
        MEDICAL_RECORD_STATUS.IN_PROGRESS
      )
    ).toBe(true);
    expect(
      medicalRecordPolicy.canTransition(MEDICAL_RECORD_STATUS.LOCKED, MEDICAL_RECORD_STATUS.DRAFT)
    ).toBe(false);
  });

  it("provides lock policy foundation", () => {
    expect(lockPolicy.canLock(MEDICAL_RECORD_STATUS.COMPLETED, null)).toBe(true);
    expect(lockPolicy.canLock(MEDICAL_RECORD_STATUS.DRAFT, null)).toBe(false);
  });

  it("provides amendment policy foundation", () => {
    expect(amendmentPolicy.canAmend(MEDICAL_RECORD_STATUS.LOCKED, new Date())).toBe(true);
    expect(amendmentPolicy.canAmend(MEDICAL_RECORD_STATUS.COMPLETED, null)).toBe(false);
  });
});
