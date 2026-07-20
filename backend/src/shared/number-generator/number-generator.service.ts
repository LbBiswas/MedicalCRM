import type { TransactionClient } from "../../database/transaction";
import { runInTransaction } from "../../database/transaction";
import { BusinessRuleError } from "../errors/app-error";
import {
  NUMBER_GENERATOR_LIMITS,
  NUMBER_SEQUENCE_ENTITIES
} from "./number-generator.constants";
import type { NumberSequenceRepository } from "./number-generator.repository.interface";
import {
  isUniqueConstraintError,
  PrismaNumberSequenceRepository
} from "./number-generator.repository";
import type { NumberSequenceEntity } from "./number-generator.types";

type TransactionRunner = <TResult>(
  operation: (client: TransactionClient) => Promise<TResult>
) => Promise<TResult>;

interface GenerateOptions {
  readonly year?: number;
  readonly client?: TransactionClient;
}

type RepositoryFactory = (client?: TransactionClient) => NumberSequenceRepository;

export class NumberGeneratorService {
  public constructor(
    private readonly repositoryFactory: RepositoryFactory = (client?: TransactionClient) =>
      new PrismaNumberSequenceRepository(client),
    private readonly transactionRunner: TransactionRunner = runInTransaction
  ) {}

  public async generate(
    hospitalId: string,
    entityType: NumberSequenceEntity,
    prefix: string,
    options: GenerateOptions = {}
  ): Promise<string> {
    const year = options.year ?? new Date().getUTCFullYear();
    this.validateInput(hospitalId, entityType, prefix, year);

    if (options.client) {
      return this.generateWithClient(hospitalId, entityType, prefix, year, options.client);
    }

    try {
      return await this.transactionRunner((client) =>
        this.generateWithClient(hospitalId, entityType, prefix, year, client)
      );
    } catch (error) {
      if (!isUniqueConstraintError(error)) throw error;

      return this.transactionRunner((client) =>
        this.generateWithClient(hospitalId, entityType, prefix, year, client)
      );
    }
  }

  private async generateWithClient(
    hospitalId: string,
    entityType: NumberSequenceEntity,
    prefix: string,
    year: number,
    client: TransactionClient
  ): Promise<string> {
    const sequence = await this.repositoryFactory(client).increment({
      hospitalId,
      entityType,
      prefix,
      year
    });

    if (sequence.currentValue > NUMBER_GENERATOR_LIMITS.MAX_SEQUENCE_VALUE) {
      throw new BusinessRuleError("Number sequence exhausted for the selected year");
    }

    return `${prefix}${year.toString()}${sequence.currentValue
      .toString()
      .padStart(NUMBER_GENERATOR_LIMITS.SEQUENCE_PAD_LENGTH, "0")}`;
  }

  private validateInput(
    hospitalId: string,
    entityType: NumberSequenceEntity,
    prefix: string,
    year: number
  ): void {
    if (!hospitalId) {
      throw new BusinessRuleError("Hospital context is required for number generation");
    }

    if (!Object.values(NUMBER_SEQUENCE_ENTITIES).includes(entityType)) {
      throw new BusinessRuleError("Unsupported number sequence entity type");
    }

    if (!prefix || prefix.length > NUMBER_GENERATOR_LIMITS.PREFIX_MAX_LENGTH) {
      throw new BusinessRuleError("Invalid number sequence prefix");
    }

    if (!Number.isInteger(year) || year < 2000 || year > 2100) {
      throw new BusinessRuleError("Invalid number sequence year");
    }
  }
}
