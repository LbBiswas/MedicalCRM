import type { Prisma, PrismaClient } from "@prisma/client";
import { prisma } from "../../database/prisma";
import type { TransactionClient } from "../../database/transaction";
import { RADIOLOGY_ORDER_STATUS } from "./radiology.constants";
import type {
  PatientRadiologyHistoryRecord,
  RadiologyServiceOrderRecord,
  RadiologyOrderWithItems,
  RadiologyRepository
} from "./radiology.repository.interface";
import type {
  PatientRadiologyHistoryFilters,
  RadiologyOrderSearchFilters,
  RadiologyTestSearchFilters
} from "./radiology.types";

type TransactionCapableClient = PrismaClient | TransactionClient;
const nullableString = (value: unknown): string | null =>
  typeof value === "string" && value.length > 0 ? value : null;

const radiologyOrderInclude = {
  items: { orderBy: { lineNumber: "asc" } },
  patient: { select: { id: true, patientId: true, firstName: true, lastName: true } },
  doctor: { select: { id: true, doctorCode: true, firstName: true, lastName: true } }
} satisfies Prisma.RadiologyOrderInclude;

export class PrismaRadiologyRepository implements RadiologyRepository {
  public constructor(private readonly client: TransactionCapableClient = prisma) {}

  public createRadiologyTest(data: Prisma.RadiologyTestCreateInput) {
    return this.client.radiologyTest.create({ data });
  }

  public updateRadiologyTest(
    hospitalId: string,
    id: string,
    expectedVersion: number,
    data: Prisma.RadiologyTestUpdateInput
  ) {
    return this.client.radiologyTest.update({
      where: { id, hospitalId, version: expectedVersion },
      data: { ...data, version: { increment: 1 } }
    });
  }

  public findRadiologyTestById(hospitalId: string, id: string) {
    return this.client.radiologyTest.findFirst({ where: { id, hospitalId, deletedAt: null } });
  }

  public findRadiologyTestByCode(hospitalId: string, testCode: string) {
    return this.client.radiologyTest.findFirst({
      where: { hospitalId, testCode, deletedAt: null }
    });
  }

  public findRadiologyTestsByIds(hospitalId: string, ids: readonly string[]) {
    return this.client.radiologyTest.findMany({
      where: { hospitalId, id: { in: [...ids] }, deletedAt: null }
    });
  }

  public async findRadiologyServicesByIds(
    hospitalId: string,
    ids: readonly string[]
  ): Promise<readonly RadiologyServiceOrderRecord[]> {
    if (ids.length === 0) return [];
    const serviceIdPlaceholders = ids.map((_, index) => `$${String(index + 2)}::uuid`).join(", ");
    const rows = await (
      this.client as unknown as {
        $queryRawUnsafe: (
          query: string,
          ...values: unknown[]
        ) => Promise<RadiologyServiceOrderRecord[]>;
      }
    ).$queryRawUnsafe(
      `SELECT s.id, s.hospital_id AS "hospitalId", s.service_number AS "serviceNumber", s.service_name AS "serviceName",
              s.clinical_description AS "clinicalDescription", s.preparation_instructions AS "preparationInstructions",
              s.estimated_duration_minutes AS "estimatedDurationMinutes", s.requires_contrast AS "requiresContrast",
              s.requires_fasting AS "requiresFasting", s.requires_consent AS "requiresConsent", s.default_priority AS "defaultPriority",
              s.default_notes AS "defaultNotes", s.active, s.status,
              json_build_object('categoryNumber', c.category_number, 'businessCode', c.business_code, 'name', c.name) AS category
       FROM radiology_services s
       JOIN radiology_service_categories c ON c.id = s.category_id
       WHERE s.hospital_id = $1::uuid AND s.id IN (${serviceIdPlaceholders}) AND s.deleted_at IS NULL`,
      hospitalId,
      ...ids
    );
    return rows;
  }

  public async searchRadiologyTests(input: RadiologyTestSearchFilters) {
    const where: Prisma.RadiologyTestWhereInput = {
      hospitalId: input.hospitalId,
      categoryCode: input.categoryCode,
      departmentId: input.departmentId,
      active: input.active,
      deletedAt: null,
      ...(input.search
        ? {
            OR: [
              { testCode: { contains: input.search, mode: "insensitive" } },
              { name: { contains: input.search, mode: "insensitive" } },
              { modality: { contains: input.search, mode: "insensitive" } },
              { bodyPart: { contains: input.search, mode: "insensitive" } }
            ]
          }
        : {})
    };
    const orderBy = {
      [input.sortBy ?? "createdAt"]: input.sortDirection ?? "desc"
    } satisfies Prisma.RadiologyTestOrderByWithRelationInput;
    const findMany = this.client.radiologyTest.findMany({
      where,
      skip: input.page * input.size,
      take: input.size,
      orderBy
    });
    const count = this.client.radiologyTest.count({ where });
    const [content, totalElements] =
      "$transaction" in this.client
        ? await this.client.$transaction([findMany, count])
        : await Promise.all([findMany, count]);
    return { content, totalElements };
  }

  public createRadiologyOrder(
    data: Prisma.RadiologyOrderCreateInput
  ): Promise<RadiologyOrderWithItems> {
    return this.client.radiologyOrder.create({ data, include: radiologyOrderInclude });
  }

  public async createRadiologyOrderFromServices(
    data: Parameters<RadiologyRepository["createRadiologyOrderFromServices"]>[0]
  ): Promise<RadiologyOrderWithItems> {
    const queryClient = this.client as unknown as {
      $queryRawUnsafe: (query: string, ...values: unknown[]) => Promise<unknown[]>;
    };
    const orders = await queryClient.$queryRawUnsafe(
      `INSERT INTO radiology_orders (
        id, hospital_id, patient_id, doctor_id, department_id, appointment_id, encounter_id, pfa_id,
        created_by, order_number, status, source_type, source_reference, priority, scheduled_at, notes, updated_at
      ) VALUES (gen_random_uuid(),$1::uuid,$2::uuid,$3::uuid,$4::uuid,$5::uuid,$6::uuid,$7::uuid,$8::uuid,$9,$10::"RadiologyOrderStatus",$11,$12,$13::"RadiologyPriority",$14,$15,CURRENT_TIMESTAMP)
      RETURNING *`,
      data.hospitalId,
      data.patientId,
      data.doctorId ?? null,
      data.departmentId ?? null,
      data.appointmentId ?? null,
      data.encounterId ?? null,
      data.pfaId ?? null,
      data.createdBy,
      data.orderNumber,
      data.status,
      data.sourceType ?? null,
      data.sourceReference ?? null,
      data.priority,
      data.scheduledAt ?? null,
      data.notes ?? null
    );
    const order = orders[0] as Record<string, unknown>;
    const orderId = String(order.id);
    for (const item of data.items) {
      await queryClient.$queryRawUnsafe(
        `INSERT INTO radiology_order_items (
          id, radiology_order_id, radiology_service_id, line_number, status, price_snapshot,
          test_code_snapshot, test_name_snapshot, category_snapshot,
          service_number_snapshot, service_name_snapshot, service_category_snapshot,
          clinical_description_snapshot, preparation_instructions_snapshot, estimated_duration_minutes_snapshot, updated_at
        ) VALUES (gen_random_uuid(),$1::uuid,$2::uuid,$3,$4::"RadiologyOrderStatus",$5,$6,$7,'OTHER'::"RadiologyTestCategory",$6,$7,$8,$9,$10,$11,CURRENT_TIMESTAMP)`,
        orderId,
        item.radiologyServiceId,
        item.lineNumber,
        data.status,
        item.priceSnapshot,
        item.serviceNumberSnapshot,
        item.serviceNameSnapshot,
        item.serviceCategorySnapshot,
        item.clinicalDescriptionSnapshot,
        item.preparationInstructionsSnapshot,
        item.estimatedDurationMinutesSnapshot
      );
    }
    const created = await this.findRadiologyOrderById(data.hospitalId, orderId);
    if (!created) throw new Error("Radiology order create failed");
    return created;
  }

  public updateRadiologyOrder(
    hospitalId: string,
    id: string,
    expectedVersion: number,
    data: Prisma.RadiologyOrderUpdateInput
  ): Promise<RadiologyOrderWithItems> {
    return this.client.radiologyOrder.update({
      where: { id, hospitalId, version: expectedVersion },
      data: { ...data, version: { increment: 1 } },
      include: radiologyOrderInclude
    });
  }

  public findRadiologyOrderById(
    hospitalId: string,
    id: string
  ): Promise<RadiologyOrderWithItems | null> {
    return this.findRadiologyOrderRaw(hospitalId, "id", id);
  }

  public findRadiologyOrderByNumber(
    hospitalId: string,
    orderNumber: string
  ): Promise<RadiologyOrderWithItems | null> {
    return this.findRadiologyOrderRaw(hospitalId, "order_number", orderNumber);
  }

  public async searchRadiologyOrders(input: RadiologyOrderSearchFilters) {
    const where: Prisma.RadiologyOrderWhereInput = {
      hospitalId: input.hospitalId,
      patientId: input.patientId,
      doctorId: input.doctorId,
      departmentId: input.departmentId,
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
              { doctor: { doctorCode: { contains: input.search, mode: "insensitive" } } },
              { doctor: { firstName: { contains: input.search, mode: "insensitive" } } },
              { doctor: { lastName: { contains: input.search, mode: "insensitive" } } },
              { department: { name: { contains: input.search, mode: "insensitive" } } }
            ]
          }
        : {}),
      orderDate:
        input.dateFrom || input.dateTo ? { gte: input.dateFrom, lte: input.dateTo } : undefined
    };
    const orderBy = {
      [input.sortBy ?? "orderDate"]: input.sortDirection ?? "desc"
    } satisfies Prisma.RadiologyOrderOrderByWithRelationInput;
    const findMany = this.client.radiologyOrder.findMany({
      where,
      skip: input.page * input.size,
      take: input.size,
      orderBy,
      include: radiologyOrderInclude
    });
    const count = this.client.radiologyOrder.count({ where });
    const [content, totalElements] =
      "$transaction" in this.client
        ? await this.client.$transaction([findMany, count])
        : await Promise.all([findMany, count]);
    return { content, totalElements };
  }

  public findRadiologyOrderItemById(hospitalId: string, id: string) {
    return this.client.radiologyOrderItem.findFirst({
      where: { id, radiologyOrder: { hospitalId, deletedAt: null } },
      include: {
        radiologyOrder: {
          select: {
            id: true,
            hospitalId: true,
            patientId: true,
            departmentId: true,
            orderNumber: true,
            status: true,
            version: true,
            deletedAt: true
          }
        }
      }
    });
  }

  public updateRadiologyOrderItem(
    id: string,
    expectedVersion: number,
    data: Prisma.RadiologyOrderItemUpdateInput
  ) {
    return this.client.radiologyOrderItem.update({
      where: { id, version: expectedVersion },
      data: { ...data, version: { increment: 1 } }
    });
  }

  public updateRadiologyOrderItemsForOrder(
    radiologyOrderId: string,
    currentStatus: string,
    data: Prisma.RadiologyOrderItemUncheckedUpdateManyInput
  ) {
    return this.client.radiologyOrderItem.updateMany({
      where: { radiologyOrderId, status: currentStatus as never },
      data: { ...data, version: { increment: 1 } }
    });
  }

  public findPatientChargeBySourceReference(hospitalId: string, sourceReference: string) {
    return this.client.patientCharge.findFirst({
      where: {
        hospitalId,
        sourceModule: "RADIOLOGY",
        sourceReference,
        deletedAt: null
      },
      select: { id: true, chargeNumber: true, sourceReference: true }
    });
  }

  public findRadiologyBillingConfiguration(hospitalId: string, asOf: Date) {
    return this.client.billingConfiguration.findFirst({
      where: {
        hospitalId,
        configurationCode: "RADIOLOGY_SERVICE_MAPPING",
        status: "ACTIVE",
        OR: [{ effectiveFrom: null }, { effectiveFrom: { lte: asOf } }],
        AND: [{ OR: [{ effectiveTo: null }, { effectiveTo: { gte: asOf } }] }]
      },
      select: { configurationValue: true },
      orderBy: [{ effectiveFrom: "desc" }, { updatedAt: "desc" }]
    });
  }

  public findApprovedBillingServiceVersionAt(
    hospitalId: string,
    serviceVersionId: string,
    asOf: Date
  ) {
    return this.client.billingServiceVersion.findFirst({
      where: {
        id: serviceVersionId,
        approvalStatus: "APPROVED",
        effectiveFrom: { lte: asOf },
        OR: [{ effectiveTo: null }, { effectiveTo: { gte: asOf } }],
        service: {
          hospitalId,
          status: "ACTIVE",
          deletedAt: null
        }
      },
      select: { id: true }
    });
  }

  public createRadiologyResult(data: Prisma.RadiologyResultCreateInput) {
    return this.client.radiologyResult.create({ data });
  }

  public updateRadiologyResult(
    id: string,
    expectedVersion: number,
    data: Prisma.RadiologyResultUpdateInput
  ) {
    return this.client.radiologyResult.update({
      where: { id, version: expectedVersion },
      data: { ...data, version: { increment: 1 } }
    });
  }

  public findRadiologyResultById(hospitalId: string, id: string) {
    return this.client.radiologyResult.findFirst({
      where: {
        id,
        deletedAt: null,
        radiologyOrderItem: { radiologyOrder: { hospitalId, deletedAt: null } }
      },
      include: {
        radiologyOrderItem: {
          select: {
            id: true,
            status: true,
            version: true,
            radiologyOrder: {
              select: { id: true, hospitalId: true, status: true, version: true, deletedAt: true }
            }
          }
        }
      }
    });
  }

  public findRadiologyResultByOrderItemId(hospitalId: string, radiologyOrderItemId: string) {
    return this.client.radiologyResult.findFirst({
      where: {
        radiologyOrderItemId,
        deletedAt: null,
        radiologyOrderItem: { radiologyOrder: { hospitalId, deletedAt: null } }
      }
    });
  }

  public async searchPatientRadiologyHistory(input: PatientRadiologyHistoryFilters) {
    const where: Prisma.RadiologyResultWhereInput = {
      deletedAt: null,
      approvedAt: { not: null },
      publishedAt: { not: null },
      radiologyOrderItem: {
        status: RADIOLOGY_ORDER_STATUS.RESULT_APPROVED,
        categorySnapshot: input.categoryCode,
        radiologyOrder: {
          hospitalId: input.hospitalId,
          patientId: input.patientId,
          doctorId: input.doctorId,
          status: RADIOLOGY_ORDER_STATUS.RESULT_APPROVED,
          deletedAt: null,
          orderDate:
            input.dateFrom || input.dateTo ? { gte: input.dateFrom, lte: input.dateTo } : undefined
        }
      }
    };
    const orderBy = this.patientRadiologyHistoryOrderBy(input);
    const findMany = this.client.radiologyResult.findMany({
      where,
      skip: input.page * input.size,
      take: input.size,
      orderBy,
      select: {
        id: true,
        radiologyOrderItemId: true,
        resultText: true,
        findings: true,
        impression: true,
        recommendation: true,
        approvedAt: true,
        publishedAt: true,
        radiologyOrderItem: {
          select: {
            id: true,
            testCodeSnapshot: true,
            testNameSnapshot: true,
            serviceNumberSnapshot: true,
            serviceNameSnapshot: true,
            serviceCategorySnapshot: true,
            categorySnapshot: true,
            radiologyOrder: {
              select: {
                id: true,
                orderNumber: true,
                orderDate: true,
                doctor: { select: { id: true, doctorCode: true, firstName: true, lastName: true } }
              }
            }
          }
        }
      }
    });
    const count = this.client.radiologyResult.count({ where });
    const [content, totalElements] =
      "$transaction" in this.client
        ? await this.client.$transaction([findMany, count])
        : await Promise.all([findMany, count]);
    return { content: content as readonly PatientRadiologyHistoryRecord[], totalElements };
  }

  private patientRadiologyHistoryOrderBy(
    input: PatientRadiologyHistoryFilters
  ): Prisma.RadiologyResultOrderByWithRelationInput {
    const direction = input.sortDirection ?? "desc";
    switch (input.sortBy) {
      case "publishedAt":
        return { publishedAt: direction };
      case "orderDate":
        return { radiologyOrderItem: { radiologyOrder: { orderDate: direction } } };
      case "testName":
        return { radiologyOrderItem: { testNameSnapshot: direction } };
      case "approvedAt":
      default:
        return { approvedAt: direction };
    }
  }

  private async findRadiologyOrderRaw(
    hospitalId: string,
    column: "id" | "order_number",
    value: string
  ): Promise<RadiologyOrderWithItems | null> {
    const queryClient = this.client as unknown as {
      $queryRawUnsafe: (query: string, ...values: unknown[]) => Promise<Record<string, unknown>[]>;
    };
    const orders = await queryClient.$queryRawUnsafe(
      `SELECT o.*, p.patient_id AS "patientBusinessId", p.first_name AS "patientFirstName", p.last_name AS "patientLastName",
              d.doctor_code AS "doctorCode", d.first_name AS "doctorFirstName", d.last_name AS "doctorLastName"
       FROM radiology_orders o
       JOIN patients p ON p.id = o.patient_id
       LEFT JOIN doctor_profiles d ON d.id = o.doctor_id
       WHERE o.hospital_id = $1::uuid AND o.${column} = ${column === "id" ? "$2::uuid" : "$2"} AND o.deleted_at IS NULL
       LIMIT 1`,
      hospitalId,
      value
    );
    const order = orders[0];
    if (!order) return null;
    const items = await queryClient.$queryRawUnsafe(
      `SELECT id, radiology_order_id AS "radiologyOrderId", radiology_test_id AS "radiologyTestId", radiology_service_id AS "radiologyServiceId",
              line_number AS "lineNumber", status, price_snapshot AS "priceSnapshot", test_code_snapshot AS "testCodeSnapshot",
              test_name_snapshot AS "testNameSnapshot", category_snapshot AS "categorySnapshot",
              service_number_snapshot AS "serviceNumberSnapshot", service_name_snapshot AS "serviceNameSnapshot",
              service_category_snapshot AS "serviceCategorySnapshot", clinical_description_snapshot AS "clinicalDescriptionSnapshot",
              preparation_instructions_snapshot AS "preparationInstructionsSnapshot",
              estimated_duration_minutes_snapshot AS "estimatedDurationMinutesSnapshot",
              modality_snapshot AS "modalitySnapshot", body_part_snapshot AS "bodyPartSnapshot",
              imaging_started_at AS "imagingStartedAt", imaging_completed_at AS "imagingCompletedAt", result_pending_at AS "resultPendingAt",
              approved_at AS "approvedAt", cancellation_reason AS "cancellationReason", cancelled_at AS "cancelledAt",
              rejection_reason AS "rejectionReason", repeat_reason AS "repeatReason", updated_by AS "updatedBy",
              created_at AS "createdAt", updated_at AS "updatedAt", version
       FROM radiology_order_items
       WHERE radiology_order_id = $1::uuid
       ORDER BY line_number ASC`,
      order.id
    );
    return {
      id: String(order.id),
      hospitalId: String(order.hospital_id),
      orderNumber: String(order.order_number),
      patientId: String(order.patient_id),
      doctorId: nullableString(order.doctor_id),
      departmentId: nullableString(order.department_id),
      appointmentId: nullableString(order.appointment_id),
      encounterId: nullableString(order.encounter_id),
      pfaId: nullableString(order.pfa_id),
      status: order.status as never,
      sourceType: nullableString(order.source_type),
      sourceReference: nullableString(order.source_reference),
      priority: order.priority as never,
      orderDate: order.order_date as Date,
      scheduledAt: order.scheduled_at as Date | null,
      imagingStartedAt: order.imaging_started_at as Date | null,
      imagingCompletedAt: order.imaging_completed_at as Date | null,
      resultPendingAt: order.result_pending_at as Date | null,
      approvedAt: order.approved_at as Date | null,
      notes: nullableString(order.notes),
      cancellationReason: nullableString(order.cancellation_reason),
      cancelledAt: order.cancelled_at as Date | null,
      cancelledBy: nullableString(order.cancelled_by),
      rejectionReason: nullableString(order.rejection_reason),
      repeatReason: nullableString(order.repeat_reason),
      createdBy: String(order.created_by),
      updatedBy: nullableString(order.updated_by),
      deletedBy: nullableString(order.deleted_by),
      createdAt: order.created_at as Date,
      updatedAt: order.updated_at as Date,
      deletedAt: null,
      version: Number(order.version),
      patient: {
        id: String(order.patient_id),
        patientId: String(order.patientBusinessId),
        firstName: String(order.patientFirstName),
        lastName: String(order.patientLastName)
      },
      doctor: nullableString(order.doctor_id)
        ? {
            id: nullableString(order.doctor_id) ?? "",
            doctorCode: nullableString(order.doctorCode),
            firstName: String(order.doctorFirstName),
            lastName: String(order.doctorLastName)
          }
        : null,
      items: items as never
    };
  }
}
