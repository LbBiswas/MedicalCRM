import {
  encounterCreateSchema,
  encounterSearchFiltersSchema,
  medicalRecordAmendmentRequestSchema,
  medicalRecordCreateSchema,
  medicalRecordLockRequestSchema,
  medicalRecordSearchFiltersSchema,
  medicalRecordUpdateSchema
} from "../../src/modules/medical-records/medical-records.validators";

const hospitalId = "85c91b28-725c-45a9-8245-28150d953fa4";
const patientId = "38df7e86-9d14-45d5-988d-e430be12df7e";
const doctorId = "de45ed8c-4c89-43d9-80f2-31a2cc5d62f4";
const createdBy = "3adca364-e960-4d0a-bfb9-92559a95533f";
const parentRecordId = "5c52664f-b193-4c9f-a5dd-a14b2fdbdbf1";

describe("Sprint 4A medical records validators", () => {
  it("accepts encounter foundation payloads", () => {
    const result = encounterCreateSchema.parse({
      hospitalId,
      encounterNumber: "ENC2026000001",
      patientId,
      doctorId,
      encounterType: "opd",
      chiefComplaint: "Fever"
    });

    expect(result.status).toBe("open");
  });

  it("rejects unsupported IPD record type during Sprint 4A", () => {
    const result = medicalRecordCreateSchema.safeParse({
      hospitalId,
      patientId,
      doctorId,
      recordType: "ipd",
      diagnosis: "Viral fever",
      treatment: "Rest and fluids",
      recordDate: "2026-07-20",
      createdBy
    });

    expect(result.success).toBe(false);
  });

  it("accepts medical record foundation payloads", () => {
    const result = medicalRecordCreateSchema.parse({
      hospitalId,
      patientId,
      doctorId,
      recordType: "opd",
      diagnosis: "Viral fever",
      treatment: "Rest and fluids",
      recordDate: "2026-07-20",
      createdBy
    });

    expect(result.status).toBe("draft");
    expect(result.version).toBe(1);
  });

  it("accepts medical record update payloads", () => {
    const result = medicalRecordUpdateSchema.parse({
      diagnosis: "Updated diagnosis",
      status: "in_progress"
    });

    expect(result.status).toBe("in_progress");
  });

  it("validates lock request shape", () => {
    const result = medicalRecordLockRequestSchema.parse({ lockedBy: createdBy });

    expect(result.lockedBy).toBe(createdBy);
  });

  it("validates amendment request shape", () => {
    const result = medicalRecordAmendmentRequestSchema.parse({
      parentRecordId,
      recordType: "opd",
      diagnosis: "Corrected diagnosis",
      treatment: "Corrected treatment",
      recordDate: "2026-07-21",
      createdBy
    });

    expect(result.parentRecordId).toBe(parentRecordId);
  });

  it("accepts search filters for records and encounters", () => {
    const recordSearch = medicalRecordSearchFiltersSchema.parse({
      hospitalId,
      patientId,
      page: 0,
      size: 20
    });
    const encounterSearch = encounterSearchFiltersSchema.parse({
      hospitalId,
      status: "open"
    });

    expect(recordSearch.size).toBe(20);
    expect(encounterSearch.status).toBe("open");
  });
});
