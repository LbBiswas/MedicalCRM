import { prisma } from "../../src/database/prisma";
import { HospitalContextRepository } from "../../src/modules/hospital-context";

jest.mock("../../src/database/prisma", () => ({
  prisma: {
    $transaction: jest.fn(),
    patient: { findFirst: jest.fn() },
    appointment: { findFirst: jest.fn() },
    encounter: { findFirst: jest.fn() }
  }
}));

interface PrismaMock {
  readonly $transaction: jest.Mock;
  readonly patient: { readonly findFirst: jest.Mock };
  readonly appointment: { readonly findFirst: jest.Mock };
  readonly encounter: { readonly findFirst: jest.Mock };
}

const mockedPrisma = prisma as unknown as PrismaMock;
const hospitalId = "11111111-1111-4111-8111-111111111111";
const patientId = "22222222-2222-4222-8222-222222222222";

describe("hospital context repository", () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it("loads patient, latest appointment, and latest encounter with hospital scoped queries", async () => {
    mockedPrisma.patient.findFirst.mockResolvedValueOnce(null);
    mockedPrisma.appointment.findFirst.mockResolvedValueOnce(null);
    mockedPrisma.encounter.findFirst.mockResolvedValueOnce(null);
    mockedPrisma.$transaction.mockImplementationOnce(
      async (operations: readonly Promise<unknown>[]) => Promise.all(operations)
    );
    const repository = new HospitalContextRepository();

    await repository.findPatientContext({ hospitalId, patientId });

    expect(mockedPrisma.patient.findFirst).toHaveBeenCalledWith(
      expect.objectContaining({
        where: { id: patientId, hospitalId, deletedAt: null }
      })
    );
    expect(mockedPrisma.appointment.findFirst).toHaveBeenCalledWith(
      expect.objectContaining({
        where: { patientId, hospitalId, deletedAt: null }
      })
    );
    expect(mockedPrisma.encounter.findFirst).toHaveBeenCalledWith(
      expect.objectContaining({
        where: { patientId, hospitalId }
      })
    );
  });
});
