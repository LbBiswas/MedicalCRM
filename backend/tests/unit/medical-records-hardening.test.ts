import { openApiDocument } from "../../src/docs/openapi";
import {
  medicalRecordAmendmentBodySchema,
  medicalRecordRegisterRequestSchema,
  medicalRecordSearchQuerySchema
} from "../../src/modules/medical-records/medical-records.validators";

const hospitalId = "11111111-1111-4111-8111-111111111111";
const patientId = "22222222-2222-4222-8222-222222222222";
const doctorId = "33333333-3333-4333-8333-333333333333";
const createdBy = "77777777-7777-4777-8777-777777777777";

describe("Sprint 4B.3 medical record API hardening", () => {
  it("rejects internal registration fields that are owned by the service layer", () => {
    const result = medicalRecordRegisterRequestSchema.safeParse({
      hospitalId,
      patientId,
      doctorId,
      recordType: "opd",
      diagnosis: "Diagnosis",
      treatment: "Treatment",
      recordDate: "2026-07-17",
      createdBy,
      status: "locked",
      version: 99
    });

    expect(result.success).toBe(false);
  });

  it("accepts the documented registration request body", () => {
    const result = medicalRecordRegisterRequestSchema.safeParse({
      hospitalId,
      patientId,
      doctorId,
      recordType: "opd",
      diagnosis: "Diagnosis",
      treatment: "Treatment",
      notes: "Notes",
      recordDate: "2026-07-17"
    });

    expect(result.success).toBe(true);
  });

  it("rejects amendment status and version overrides", () => {
    const result = medicalRecordAmendmentBodySchema.safeParse({
      recordType: "opd",
      diagnosis: "Corrected diagnosis",
      treatment: "Corrected treatment",
      recordDate: "2026-07-17",
      createdBy,
      status: "locked",
      version: 7
    });

    expect(result.success).toBe(false);
  });

  it("enforces maximum search page size before controller execution", () => {
    const result = medicalRecordSearchQuerySchema.safeParse({
      hospitalId,
      page: "0",
      size: "101"
    });

    expect(result.success).toBe(false);
  });

  it("keeps encounters internal and undocumented as standalone APIs", () => {
    const paths = Object.keys(openApiDocument.paths);

    expect(paths.some((path) => path.includes("encounter"))).toBe(false);
  });

  it("keeps PHI out of the documented list endpoint example", () => {
    const medicalRecordsPath = openApiDocument.paths["/medical-records"];
    const example = medicalRecordsPath.get.responses["200"].content["application/json"].example;
    const serializedExample = JSON.stringify(example);

    expect(serializedExample).not.toContain("diagnosis");
    expect(serializedExample).not.toContain("treatment");
    expect(serializedExample).not.toContain("notes");
    expect(serializedExample).not.toContain("version");
    expect(serializedExample).not.toContain("createdBy");
  });
});
