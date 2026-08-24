/* eslint-disable @typescript-eslint/no-explicit-any, @typescript-eslint/no-unsafe-assignment, @typescript-eslint/no-unsafe-call, @typescript-eslint/no-unsafe-member-access, @typescript-eslint/no-unsafe-return */
import type { Prisma, PrismaClient } from "@prisma/client";
import { prisma } from "../../database/prisma";
import type { TransactionClient } from "../../database/transaction";

type TransactionCapableClient = PrismaClient | TransactionClient;

export const LABORATORY_BILLING_MAPPING_CONFIGURATION_CODE = "LABORATORY_SERVICE_MAPPING";
export const LABORATORY_BILLING_MAPPING_CONFIGURATION_CATEGORY = "LABORATORY";

const billingServiceVersionInclude = {
  service: {
    select: {
      id: true,
      serviceCode: true,
      serviceName: true,
      category: true,
      status: true,
      hospitalId: true,
      deletedAt: true
    }
  },
  tax: { select: { taxCode: true, taxName: true, rate: true } },
  discountRule: {
    select: { ruleCode: true, ruleName: true, authorizationLevel: true, status: true }
  }
} satisfies Prisma.BillingServiceVersionInclude;

export class LaboratoryBillingMappingRepository {
  public constructor(private readonly client: TransactionCapableClient = prisma) {}

  public findLabTestByCode(hospitalId: string, testCode: string): Promise<unknown> {
    return (this.client as any).labTest.findFirst({
      where: {
        hospitalId,
        testCode: { equals: testCode, mode: "insensitive" },
        deletedAt: null
      },
      select: {
        id: true,
        testCode: true,
        name: true,
        active: true,
        departmentId: true
      }
    });
  }

  public findBillingServiceVersion(hospitalId: string, serviceVersionId: string): Promise<unknown> {
    return (this.client as any).billingServiceVersion.findFirst({
      where: {
        id: serviceVersionId,
        service: {
          hospitalId,
          deletedAt: null
        }
      },
      include: billingServiceVersionInclude
    });
  }

  public findBillingConfiguration(hospitalId: string): Promise<unknown> {
    return (this.client as any).billingConfiguration.findUnique({
      where: {
        hospitalId_configurationCode: {
          hospitalId,
          configurationCode: LABORATORY_BILLING_MAPPING_CONFIGURATION_CODE
        }
      }
    });
  }

  public createBillingConfiguration(input: {
    readonly hospitalId: string;
    readonly actorUserId: string;
    readonly configurationValue: Prisma.InputJsonValue;
    readonly effectiveFrom?: Date | null;
    readonly effectiveTo?: Date | null;
  }): Promise<unknown> {
    return (this.client as any).billingConfiguration.create({
      data: {
        hospitalId: input.hospitalId,
        configurationCode: LABORATORY_BILLING_MAPPING_CONFIGURATION_CODE,
        configurationCategory: LABORATORY_BILLING_MAPPING_CONFIGURATION_CATEGORY,
        configurationValue: input.configurationValue,
        status: "ACTIVE",
        effectiveFrom: input.effectiveFrom ?? null,
        effectiveTo: input.effectiveTo ?? null,
        createdBy: input.actorUserId
      }
    });
  }

  public updateBillingConfiguration(
    hospitalId: string,
    configurationId: string,
    expectedVersion: number,
    input: {
      readonly actorUserId: string;
      readonly configurationValue: Prisma.InputJsonValue;
      readonly effectiveFrom?: Date | null;
      readonly effectiveTo?: Date | null;
    }
  ): Promise<unknown> {
    return (this.client as any).$transaction(async (tx: any) => {
      const result = await tx.billingConfiguration.updateMany({
        where: {
          id: configurationId,
          hospitalId,
          version: expectedVersion
        },
        data: {
          configurationValue: input.configurationValue,
          status: "ACTIVE",
          effectiveFrom: input.effectiveFrom ?? null,
          effectiveTo: input.effectiveTo ?? null,
          updatedBy: input.actorUserId,
          version: { increment: 1 }
        }
      });

      if (result.count !== 1) return null;

      return tx.billingConfiguration.findFirst({
        where: {
          id: configurationId,
          hospitalId
        }
      });
    });
  }
}
