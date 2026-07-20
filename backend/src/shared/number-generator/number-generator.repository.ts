import type { Prisma, PrismaClient } from "@prisma/client";
import { prisma } from "../../database/prisma";
import type { TransactionClient } from "../../database/transaction";
import type { NumberSequenceRepository } from "./number-generator.repository.interface";
import type { NumberGenerationInput, NumberSequenceValue } from "./number-generator.types";

type TransactionCapableClient = PrismaClient | TransactionClient;

export class PrismaNumberSequenceRepository implements NumberSequenceRepository {
  public constructor(private readonly client: TransactionCapableClient = prisma) {}

  public async increment(input: Required<NumberGenerationInput>): Promise<NumberSequenceValue> {
    const sequence = await this.client.numberSequence.upsert({
      where: {
        hospitalId_entityType_year: {
          hospitalId: input.hospitalId,
          entityType: input.entityType,
          year: input.year
        }
      },
      create: {
        hospital: { connect: { id: input.hospitalId } },
        entityType: input.entityType,
        prefix: input.prefix,
        year: input.year,
        currentValue: 1
      },
      update: {
        prefix: input.prefix,
        currentValue: { increment: 1 }
      },
      select: { currentValue: true }
    });

    return sequence;
  }
}

export function isUniqueConstraintError(error: unknown): boolean {
  return (
    typeof error === "object" &&
    error !== null &&
    "code" in error &&
    (error as Prisma.PrismaClientKnownRequestError).code === "P2002"
  );
}
