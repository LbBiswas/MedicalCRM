import { doctorWriteSchema } from "../../src/modules/doctors/doctors.validators";
import { departmentWriteSchema } from "../../src/modules/departments/departments.validators";
import { specializationWriteSchema } from "../../src/modules/specializations/specializations.validators";
import { createTaxSchema } from "../../src/modules/taxes/taxes.validators";

const hospitalId = "85c91b28-725c-45a9-8245-28150d953fa4";
const departmentId = "06be64fd-8737-4ed1-850e-53adfbb18f17";
const specializationId = "3855d358-0002-48a8-938b-3db5b8b44d9b";

describe("Sprint 2 validators", () => {
  it("validates department creation input", () => {
    expect(
      departmentWriteSchema.parse({
        hospitalId,
        deptCode: "CARD",
        name: "Cardiology"
      })
    ).toMatchObject({ active: true });
  });

  it("rejects invalid tax rates", () => {
    expect(() =>
      createTaxSchema.parse({
        taxCode: "BAD",
        taxName: "Bad",
        rate: 101,
        effectiveFrom: "2026-01-01"
      })
    ).toThrow();
  });

  it("validates specialization creation input", () => {
    expect(
      specializationWriteSchema.parse({
        hospitalId,
        departmentId,
        speciality: "Cardiology"
      })
    ).toMatchObject({ active: true });
  });

  it("requires doctors to have degrees and specializations", () => {
    expect(() =>
      doctorWriteSchema.parse({
        hospitalId,
        departmentId,
        firstName: "Ada",
        lastName: "Lovelace",
        email: "ada@example.com",
        phone: "9999999999",
        degrees: [],
        specializationIds: [specializationId]
      })
    ).toThrow();
  });

  it("validates a complete doctor transaction payload", () => {
    const parsed = doctorWriteSchema.parse({
      hospitalId,
      departmentId,
      firstName: "Ada",
      lastName: "Lovelace",
      email: "ada@example.com",
      phone: "9999999999",
      degrees: [
        {
          degreeName: "MBBS",
          institute: "Medical College",
          yearOfPassing: 2020,
          licenseCode: "LIC123"
        }
      ],
      specializationIds: [specializationId],
      availability: [{ dayOfWeek: 1, startTime: "09:00", endTime: "12:00" }]
    });

    expect(parsed.consultationCharge).toBe(0);
    expect(parsed.availability[0]?.slotMinutes).toBe(15);
  });
});
