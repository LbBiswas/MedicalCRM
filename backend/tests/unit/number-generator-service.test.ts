import type { TransactionClient } from "../../src/database/transaction";
import { BusinessRuleError } from "../../src/shared/errors/app-error";
import { NUMBER_SEQUENCE_ENTITIES } from "../../src/shared/number-generator/number-generator.constants";
import type { NumberSequenceRepository } from "../../src/shared/number-generator/number-generator.repository.interface";
import { NumberGeneratorService } from "../../src/shared/number-generator/number-generator.service";

const hospitalId = "11111111-1111-4111-8111-111111111111";

function repositoryMock(
  overrides: Partial<Record<keyof NumberSequenceRepository, jest.Mock>> = {}
): jest.Mocked<NumberSequenceRepository> {
  return {
    increment: jest.fn().mockResolvedValue({ currentValue: 1 }),
    ...overrides
  };
}

function transactionRunnerSpy(client: TransactionClient = {} as TransactionClient) {
  const spy = jest.fn();
  const runner = async <TResult>(
    operation: (transactionClient: TransactionClient) => Promise<TResult>
  ): Promise<TResult> => {
    spy();
    return operation(client);
  };
  return { runner, spy, client };
}

describe("number generator service", () => {
  it("generates a tenant-scoped formatted number inside a transaction", async () => {
    const increment = jest.fn().mockResolvedValue({ currentValue: 42 });
    const repository = repositoryMock({
      increment
    });
    const transaction = transactionRunnerSpy();
    const service = new NumberGeneratorService(() => repository, transaction.runner);

    const result = await service.generate(
      hospitalId,
      NUMBER_SEQUENCE_ENTITIES.PRESCRIPTION,
      "RX",
      { year: 2026 }
    );

    expect(result).toBe("RX2026000042");
    expect(transaction.spy).toHaveBeenCalledTimes(1);
    expect(increment).toHaveBeenCalledWith({
      hospitalId,
      entityType: NUMBER_SEQUENCE_ENTITIES.PRESCRIPTION,
      prefix: "RX",
      year: 2026
    });
  });

  it("uses the provided transaction client instead of opening a nested transaction", async () => {
    const repository = repositoryMock();
    const transaction = transactionRunnerSpy();
    const client = {} as TransactionClient;
    const factory = jest.fn().mockReturnValue(repository);
    const service = new NumberGeneratorService(factory, transaction.runner);

    await service.generate(hospitalId, NUMBER_SEQUENCE_ENTITIES.INVOICE, "INV", {
      year: 2026,
      client
    });

    expect(transaction.spy).not.toHaveBeenCalled();
    expect(factory).toHaveBeenCalledWith(client);
  });

  it("retries the transaction once when the initial sequence insert races", async () => {
    const repository = repositoryMock({
      increment: jest
        .fn()
        .mockRejectedValueOnce({ code: "P2002" })
        .mockResolvedValueOnce({ currentValue: 2 })
    });
    const transaction = transactionRunnerSpy();
    const service = new NumberGeneratorService(() => repository, transaction.runner);

    const result = await service.generate(
      hospitalId,
      NUMBER_SEQUENCE_ENTITIES.PRESCRIPTION,
      "RX",
      { year: 2026 }
    );

    expect(result).toBe("RX2026000002");
    expect(transaction.spy).toHaveBeenCalledTimes(2);
  });

  it("documents concurrent first-time generation behavior for one tenant entity year", async () => {
    let sequenceRowCount = 0;
    const returnedValues = new Set<number>();
    const increment = jest
      .fn()
      .mockImplementationOnce(() => {
        sequenceRowCount += 1;
        returnedValues.add(1);
        return { currentValue: 1 };
      })
      .mockRejectedValueOnce({ code: "P2002" })
      .mockImplementationOnce(() => {
        returnedValues.add(2);
        return { currentValue: 2 };
      });
    const repository = repositoryMock({ increment });
    const service = new NumberGeneratorService(() => repository, transactionRunnerSpy().runner);

    const [firstNumber, secondNumber] = await Promise.all([
      service.generate(hospitalId, NUMBER_SEQUENCE_ENTITIES.PRESCRIPTION, "RX", {
        year: 2026
      }),
      service.generate(hospitalId, NUMBER_SEQUENCE_ENTITIES.PRESCRIPTION, "RX", {
        year: 2026
      })
    ]);

    expect(sequenceRowCount).toBe(1);
    expect(new Set([firstNumber, secondNumber]).size).toBe(2);
    expect(returnedValues).toEqual(new Set([1, 2]));
    expect(increment).toHaveBeenCalledTimes(3);
  });

  it.todo(
    "Sprint 4E: verify concurrent first-time number generation against PostgreSQL creates one sequence row, returns unique numbers, and exercises retry only when the database surfaces a unique-key race"
  );

  it("rejects invalid prefixes before touching the repository", async () => {
    const increment = jest.fn().mockResolvedValue({ currentValue: 1 });
    const repository = repositoryMock();
    repository.increment = increment;
    const service = new NumberGeneratorService(() => repository, transactionRunnerSpy().runner);

    await expect(
      service.generate(hospitalId, NUMBER_SEQUENCE_ENTITIES.PATIENT, "", { year: 2026 })
    ).rejects.toBeInstanceOf(BusinessRuleError);
    expect(increment).not.toHaveBeenCalled();
  });

  it("rejects exhausted yearly sequences", async () => {
    const repository = repositoryMock({
      increment: jest.fn().mockResolvedValue({ currentValue: 1000000 })
    });
    const service = new NumberGeneratorService(() => repository, transactionRunnerSpy().runner);

    await expect(
      service.generate(hospitalId, NUMBER_SEQUENCE_ENTITIES.PRESCRIPTION, "RX", {
        year: 2026
      })
    ).rejects.toBeInstanceOf(BusinessRuleError);
  });
});
