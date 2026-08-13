import {
  mapEncounter,
  mapMedicalRecord
} from "../../src/modules/medical-records/medical-records.mapper";

describe("Sprint 4A medical records mapper", () => {
  it("maps encounter DTOs", () => {
    const mapped = mapEncounter({
      id: "encounter-id",
      hospitalId: "hospital-id",
      encounterNumber: "ENC2026000001",
      patientId: "patient-id",
      doctorId: "doctor-id",
      appointmentId: "appointment-id",
      encounterType: "opd",
      status: "open",
      chiefComplaint: "Fever",
      startedAt: new Date("2026-07-20T09:00:00.000Z"),
      closedAt: null,
      createdAt: new Date("2026-07-20T09:00:00.000Z"),
      updatedAt: new Date("2026-07-20T09:00:00.000Z")
    });

    expect(mapped.encounterNumber).toBe("ENC2026000001");
    expect(mapped.closedAt).toBeNull();
  });

  it("maps medical record DTOs", () => {
    const mapped = mapMedicalRecord({
      id: "record-id",
      hospitalId: "hospital-id",
      patientId: "patient-id",
      doctorId: "doctor-id",
      appointmentId: null,
      encounterId: "encounter-id",
      recordType: "opd",
      diagnosis: "Viral fever",
      treatment: "Rest and fluids",
      notes: null,
      recordDate: new Date("2026-07-20T00:00:00.000Z"),
      status: "draft",
      version: 1,
      parentRecordId: null,
      lockedAt: null,
      createdBy: "user-id",
      createdAt: new Date("2026-07-20T09:00:00.000Z"),
      updatedAt: new Date("2026-07-20T09:00:00.000Z")
    });

    expect(mapped.recordDate).toBe("2026-07-20");
    expect(mapped.version).toBe(1);
    expect(mapped.lockedAt).toBeNull();
  });
});
