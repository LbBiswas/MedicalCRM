import type { Prisma, PrismaClient } from "@prisma/client";
import { prisma } from "../../database/prisma";
import type { TransactionClient } from "../../database/transaction";
import type {
  LaboratoryRepository,
  LabOrderWithItems,
  PatientLabHistoryRecord
} from "./laboratory.repository.interface";
import type {
  LabOrderSearchFilters,
  LabTestSearchFilters,
  PatientLabHistoryFilters
} from "./laboratory.types";
import { LAB_ORDER_ITEM_STATUS, LAB_ORDER_STATUS } from "./laboratory.constants";

type TransactionCapableClient = PrismaClient | TransactionClient;

const labOrderInclude = {
  items: { orderBy: { lineNumber: "asc" } },
  patient: { select: { id: true, patientId: true, firstName: true, lastName: true } },
  doctor: { select: { id: true, doctorCode: true, firstName: true, lastName: true } }
} satisfies Prisma.LabOrderInclude;

export class PrismaLaboratoryRepository implements LaboratoryRepository {
  public constructor(private readonly client: TransactionCapableClient = prisma) {}

  public createLabTest(data: Prisma.LabTestCreateInput) {
    return this.client.labTest.create({ data });
  }

  public updateLabTest(
    hospitalId: string,
    id: string,
    expectedVersion: number,
    data: Prisma.LabTestUpdateInput
  ) {
    return this.client.labTest.update({
      where: { id, hospitalId, version: expectedVersion },
      data: { ...data, version: { increment: 1 } }
    });
  }

  public findLabTestById(hospitalId: string, id: string) {
    return this.client.labTest.findFirst({ where: { id, hospitalId, deletedAt: null } });
  }

  public findLabTestByCode(hospitalId: string, testCode: string) {
    return this.client.labTest.findFirst({
      where: { hospitalId, testCode: { equals: testCode, mode: "insensitive" }, deletedAt: null }
    });
  }

  public findLabTestsByIds(hospitalId: string, ids: readonly string[]) {
    return this.client.labTest.findMany({
      where: { hospitalId, id: { in: [...ids] }, deletedAt: null }
    });
  }

  public async searchLabTests(input: LabTestSearchFilters) {
    const where: Prisma.LabTestWhereInput = {
      hospitalId: input.hospitalId,
      categoryCode: input.categoryCode,
      departmentId: input.departmentId,
      active: input.active,
      deletedAt: null,
      ...(input.search
        ? {
            OR: [
              { testCode: { contains: input.search, mode: "insensitive" } },
              { name: { contains: input.search, mode: "insensitive" } }
            ]
          }
        : {})
    };
    const orderBy = {
      [input.sortBy ?? "createdAt"]: input.sortDirection ?? "desc"
    } satisfies Prisma.LabTestOrderByWithRelationInput;
    const findMany = this.client.labTest.findMany({
      where,
      skip: input.page * input.size,
      take: input.size,
      orderBy
    });
    const count = this.client.labTest.count({ where });
    const [content, totalElements] =
      "$transaction" in this.client
        ? await this.client.$transaction([findMany, count])
        : await Promise.all([findMany, count]);
    return { content, totalElements };
  }

  public createLabOrder(data: Prisma.LabOrderCreateInput): Promise<LabOrderWithItems> {
    return this.client.labOrder.create({ data, include: labOrderInclude });
  }

  public updateLabOrder(
    hospitalId: string,
    id: string,
    expectedVersion: number,
    data: Prisma.LabOrderUpdateInput
  ): Promise<LabOrderWithItems> {
    return this.client.labOrder.update({
      where: { id, hospitalId, version: expectedVersion },
      data: { ...data, version: { increment: 1 } },
      include: labOrderInclude
    });
  }

  public findLabOrderById(hospitalId: string, id: string): Promise<LabOrderWithItems | null> {
    return this.client.labOrder.findFirst({
      where: { id, hospitalId, deletedAt: null },
      include: labOrderInclude
    });
  }

  public findLabOrderByNumber(
    hospitalId: string,
    orderNumber: string
  ): Promise<LabOrderWithItems | null> {
    return this.client.labOrder.findFirst({
      where: { orderNumber, hospitalId, deletedAt: null },
      include: labOrderInclude
    });
  }

  public async searchLabOrders(input: LabOrderSearchFilters) {
    const where: Prisma.LabOrderWhereInput = {
      hospitalId: input.hospitalId,
      patientId: input.patientId,
      doctorId: input.doctorId,
      status: input.status,
      priority: input.priority,
      deletedAt: null,
      ...(input.search
        ? {
            OR: [
              { orderNumber: { contains: input.search, mode: "insensitive" } },
              { sourceReference: { contains: input.search, mode: "insensitive" } },
              { patient: { patientId: { contains: input.search, mode: "insensitive" } } },
              { patient: { firstName: { contains: input.search, mode: "insensitive" } } },
              { patient: { lastName: { contains: input.search, mode: "insensitive" } } },
              { doctor: { firstName: { contains: input.search, mode: "insensitive" } } },
              { doctor: { lastName: { contains: input.search, mode: "insensitive" } } }
            ]
          }
        : {}),
      orderDate:
        input.dateFrom || input.dateTo
          ? {
              gte: input.dateFrom,
              lte: input.dateTo
            }
          : undefined
    };
    const orderBy = {
      [input.sortBy ?? "orderDate"]: input.sortDirection ?? "desc"
    } satisfies Prisma.LabOrderOrderByWithRelationInput;
    const findMany = this.client.labOrder.findMany({
      where,
      skip: input.page * input.size,
      take: input.size,
      orderBy,
      include: labOrderInclude
    });
    const count = this.client.labOrder.count({ where });
    const [content, totalElements] =
      "$transaction" in this.client
        ? await this.client.$transaction([findMany, count])
        : await Promise.all([findMany, count]);
    return { content, totalElements };
  }

  public findLabOrderItemById(hospitalId: string, id: string) {
    return this.client.labOrderItem.findFirst({
      where: { id, labOrder: { hospitalId, deletedAt: null } },
      include: {
        labOrder: {
          select: {
            id: true,
            hospitalId: true,
            patientId: true,
            orderNumber: true,
            status: true,
            deletedAt: true
          }
        },
        labTest: { select: { id: true, testCode: true, departmentId: true } }
      }
    });
  }

  public updateLabOrderItem(
    id: string,
    expectedVersion: number,
    data: Prisma.LabOrderItemUpdateInput
  ) {
    return this.client.labOrderItem.update({
      where: { id, version: expectedVersion },
      data: { ...data, version: { increment: 1 } }
    });
  }

  public findPatientChargeBySourceReference(hospitalId: string, sourceReference: string) {
    return this.client.patientCharge.findFirst({
      where: {
        hospitalId,
        sourceModule: "LABORATORY",
        sourceReference,
        deletedAt: null
      },
      select: { id: true, chargeNumber: true, sourceReference: true }
    });
  }

  public findActiveBillingConfigurations(
    hospitalId: string,
    configurationCodes: readonly string[]
  ) {
    const today = new Date();
    return this.client.billingConfiguration.findMany({
      where: {
        hospitalId,
        configurationCode: { in: [...configurationCodes] },
        status: "ACTIVE",
        OR: [{ effectiveFrom: null }, { effectiveFrom: { lte: today } }],
        AND: [{ OR: [{ effectiveTo: null }, { effectiveTo: { gte: today } }] }]
      },
      select: { configurationValue: true },
      orderBy: [{ effectiveFrom: "desc" }, { updatedAt: "desc" }]
    });
  }

  public findApprovedBillingServiceVersion(hospitalId: string, serviceVersionId: string) {
    const today = new Date();
    return this.client.billingServiceVersion.findFirst({
      where: {
        id: serviceVersionId,
        approvalStatus: "APPROVED",
        effectiveFrom: { lte: today },
        OR: [{ effectiveTo: null }, { effectiveTo: { gte: today } }],
        service: {
          hospitalId,
          status: "ACTIVE",
          deletedAt: null
        }
      },
      select: { id: true }
    });
  }

  public createLabResult(data: Prisma.LabResultCreateInput) {
    return this.client.labResult.create({ data });
  }

  public updateLabResult(id: string, expectedVersion: number, data: Prisma.LabResultUpdateInput) {
    return this.client.labResult.update({
      where: { id, version: expectedVersion },
      data: { ...data, version: { increment: 1 } }
    });
  }

  public findLabResultById(hospitalId: string, id: string) {
    return this.client.labResult.findFirst({
      where: { id, deletedAt: null, labOrderItem: { labOrder: { hospitalId, deletedAt: null } } },
      include: {
        labOrderItem: {
          select: {
            id: true,
            status: true,
            labOrder: { select: { id: true, hospitalId: true, status: true, deletedAt: true } }
          }
        }
      }
    });
  }

  public findLabResultByOrderItemId(hospitalId: string, labOrderItemId: string) {
    return this.client.labResult.findFirst({
      where: {
        labOrderItemId,
        deletedAt: null,
        labOrderItem: { labOrder: { hospitalId, deletedAt: null } }
      }
    });
  }

  public async searchPatientLabHistory(input: PatientLabHistoryFilters) {
    const where: Prisma.LabResultWhereInput = {
      deletedAt: null,
      verifiedAt: { not: null },
      publishedAt: { not: null },
      abnormalFlag: input.abnormalFlag,
      labOrderItem: {
        status: { not: LAB_ORDER_ITEM_STATUS.CANCELLED },
        categorySnapshot: input.categoryCode,
        labOrder: {
          hospitalId: input.hospitalId,
          patientId: input.patientId,
          doctorId: input.doctorId,
          status: { not: LAB_ORDER_STATUS.CANCELLED },
          deletedAt: null,
          orderDate:
            input.dateFrom || input.dateTo
              ? {
                  gte: input.dateFrom,
                  lte: input.dateTo
                }
              : undefined
        }
      }
    };
    const orderBy = this.patientLabHistoryOrderBy(input);
    const findMany = this.client.labResult.findMany({
      where,
      skip: input.page * input.size,
      take: input.size,
      orderBy,
      select: {
        id: true,
        labOrderItemId: true,
        resultText: true,
        resultJson: true,
        abnormalFlag: true,
        referenceRange: true,
        unit: true,
        interpretation: true,
        verifiedAt: true,
        publishedAt: true,
        labOrderItem: {
          select: {
            id: true,
            testCodeSnapshot: true,
            testNameSnapshot: true,
            categorySnapshot: true,
            labOrder: {
              select: {
                id: true,
                orderNumber: true,
                orderDate: true,
                doctor: {
                  select: { id: true, doctorCode: true, firstName: true, lastName: true }
                }
              }
            }
          }
        }
      }
    });
    const count = this.client.labResult.count({ where });
    const [content, totalElements] =
      "$transaction" in this.client
        ? await this.client.$transaction([findMany, count])
        : await Promise.all([findMany, count]);
    return { content: content as readonly PatientLabHistoryRecord[], totalElements };
  }

  private patientLabHistoryOrderBy(
    input: PatientLabHistoryFilters
  ): Prisma.LabResultOrderByWithRelationInput {
    const direction = input.sortDirection ?? "desc";
    switch (input.sortBy) {
      case "publishedAt":
        return { publishedAt: direction };
      case "orderDate":
        return { labOrderItem: { labOrder: { orderDate: direction } } };
      case "testName":
        return { labOrderItem: { testNameSnapshot: direction } };
      case "verifiedAt":
      default:
        return { verifiedAt: direction };
    }
  }
}
