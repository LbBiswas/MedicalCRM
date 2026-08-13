/* eslint-disable @typescript-eslint/no-explicit-any, @typescript-eslint/no-unsafe-assignment, @typescript-eslint/no-unsafe-call, @typescript-eslint/no-unsafe-member-access, @typescript-eslint/no-unsafe-return */
import type { Prisma, PrismaClient } from "@prisma/client";
import { prisma } from "../../database/prisma";
import type { TransactionClient } from "../../database/transaction";

type TransactionCapableClient = PrismaClient | TransactionClient;

export const RADIOLOGY_BILLING_MAPPING_CONFIGURATION_CODE = "RADIOLOGY_SERVICE_MAPPING";
export const RADIOLOGY_BILLING_MAPPING_CONFIGURATION_CATEGORY = "RADIOLOGY";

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

export class RadiologyBillingMappingRepository {
  public constructor(private readonly client: TransactionCapableClient = prisma) {}

  public findRadiologyServiceByNumber(hospitalId: string, serviceNumber: string): Promise<unknown> {
    return (this.client as any).radiologyService.findFirst({
      where: {
        hospitalId,
        serviceNumber: { equals: serviceNumber, mode: "insensitive" },
        deletedAt: null
      },
      select: {
        id: true,
        serviceNumber: true,
        serviceName: true,
        active: true,
        status: true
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
          configurationCode: RADIOLOGY_BILLING_MAPPING_CONFIGURATION_CODE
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
        configurationCode: RADIOLOGY_BILLING_MAPPING_CONFIGURATION_CODE,
        configurationCategory: RADIOLOGY_BILLING_MAPPING_CONFIGURATION_CATEGORY,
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
