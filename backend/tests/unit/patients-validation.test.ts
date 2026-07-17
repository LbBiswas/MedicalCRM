import {
  patientRegisterSchema,
  patientSearchSchema,
  patientUpdateSchema
} from "../../src/modules/patients/patients.validators";

const hospitalId = "85c91b28-725c-45a9-8245-28150d953fa4";

describe("Sprint 3A patient validation", () => {
  it("normalizes phone and document values for registration", () => {
    const result = patientRegisterSchema.parse({
      patientPayload: {
        hospitalId,
        firstName: "Rina",
        lastName: "Das",
        phone: "+91 98745 63210",
        dateOfBirth: "1999-06-11",
        genderCode: "female"
      },
      patientDocumentPayload: [
        {
          hospitalId,
          documentTypeCode: "pan",
          documentNumber: "abcde1234f"
        }
      ]
    });

    expect(result.patientPayload.phone).toBe("919874563210");
    expect(result.patientPayload.genderCode).toBe("FEMALE");
    expect(result.patientDocumentPayload[0]?.documentTypeCode).toBe("PAN");
    expect(result.patientDocumentPayload[0]?.documentNumber).toBe("ABCDE1234F");
  });

  it("rejects future date of birth", () => {
    const result = patientRegisterSchema.safeParse({
      patientPayload: {
        hospitalId,
        firstName: "Rina",
        lastName: "Das",
        phone: "9874563210",
        dateOfBirth: "2999-06-11",
        genderCode: "FEMALE"
      },
      patientDocumentPayload: [{ documentTypeCode: "PAN", documentNumber: "ABCDE1234F" }]
    });

    expect(result.success).toBe(false);
  });

  it("rejects invalid document numbers by type", () => {
    const result = patientRegisterSchema.safeParse({
      patientPayload: {
        hospitalId,
        firstName: "Rina",
        lastName: "Das",
        phone: "9874563210",
        dateOfBirth: "1999-06-11",
        genderCode: "FEMALE"
      },
      patientDocumentPayload: [{ documentTypeCode: "AADHAAR", documentNumber: "1234" }]
    });

    expect(result.success).toBe(false);
  });

  it("requires at least one document on create", () => {
    const result = patientRegisterSchema.safeParse({
      patientPayload: {
        hospitalId,
        firstName: "Rina",
        lastName: "Das",
        phone: "9874563210",
        dateOfBirth: "1999-06-11",
        genderCode: "FEMALE"
      },
      patientDocumentPayload: []
    });

    expect(result.success).toBe(false);
  });

  it("accepts paginated patient search filters", () => {
    const result = patientSearchSchema.parse({
      hospitalId,
      search: "PAT20260001",
      page: 0,
      size: 10,
      sort: ["lastName,asc"]
    });

    expect(result.size).toBe(10);
  });

  it("accepts partial patient update with optional documents", () => {
    const result = patientUpdateSchema.parse({
      patientPayload: { email: "rina@example.com" },
      patientDocumentPayload: [{ documentTypeCode: "PASSPORT", documentNumber: "A1234567" }]
    });

    expect(result.patientPayload.email).toBe("rina@example.com");
  });
});
