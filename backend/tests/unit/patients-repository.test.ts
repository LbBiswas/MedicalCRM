import { PatientsRepository } from "../../src/modules/patients/patients.repository";

const hospitalId = "11111111-1111-4111-8111-111111111111";

describe("PatientsRepository", () => {
  it("returns the highest numeric patient business id for a yearly prefix", async () => {
    const client = {
      patient: {
        findMany: jest.fn().mockResolvedValue([
          { patientId: "PAT20260009" },
          { patientId: "PAT202600010" },
          { patientId: "PAT20260010" },
          { patientId: "PAT20250099" }
        ])
      }
    };
    const repository = new PatientsRepository(client as never);

    const result = await repository.findLastPatientId(hospitalId, "PAT2026");

    expect(client.patient.findMany).toHaveBeenCalledWith({
      where: {
        hospitalId,
        patientId: { startsWith: "PAT2026", mode: "insensitive" }
      },
      select: { patientId: true }
    });
    expect(result).toEqual({ patientId: "PAT202600010" });
  });
});
