/* eslint-disable @typescript-eslint/no-explicit-any, @typescript-eslint/no-unsafe-assignment, @typescript-eslint/no-unsafe-call, @typescript-eslint/no-unsafe-member-access, @typescript-eslint/no-unsafe-return, @typescript-eslint/restrict-template-expressions */
import type { PrismaClient } from "@prisma/client";
import { prisma } from "../../database/prisma";
import type { TransactionClient } from "../../database/transaction";
import type {
  SearchRadiologyServiceCategoriesDto,
  SearchRadiologyServicesDto
} from "./radiology-service-master.dto";

type TransactionCapableClient = PrismaClient | TransactionClient;

const serviceInclude = {
  category: {
    select: { id: true, categoryNumber: true, businessCode: true, name: true, active: true }
  },
  department: { select: { id: true, deptCode: true, name: true, active: true } }
} as const;

export class RadiologyServiceMasterRepository {
  public constructor(private readonly client: TransactionCapableClient = prisma) {}

  public async searchCategories(hospitalId: string, input: SearchRadiologyServiceCategoriesDto) {
    if (!(this.client as any).radiologyServiceCategory) {
      const clauses = ["hospital_id = $1", "deleted_at IS NULL"];
      const values: unknown[] = [hospitalId];
      if (input.search) {
        values.push(`%${input.search}%`);
        clauses.push(
          `(category_number ILIKE $${values.length} OR business_code ILIKE $${values.length} OR name ILIKE $${values.length})`
        );
      }
      if (input.active !== undefined) {
        values.push(input.active);
        clauses.push(`active = $${values.length}`);
      }
      const orderBy = ["createdAt", "updatedAt", "name", "businessCode", "categoryNumber"].includes(
        input.sortBy ?? ""
      )
        ? String(input.sortBy)
            .replace("createdAt", "created_at")
            .replace("updatedAt", "updated_at")
            .replace("businessCode", "business_code")
            .replace("categoryNumber", "category_number")
        : "name";
      const direction = input.sortDirection === "desc" ? "DESC" : "ASC";
      const whereSql = clauses.join(" AND ");
      const countValues = [...values];
      values.push(input.size, input.page * input.size);
      const content = await (this.client as any).$queryRawUnsafe(
        `SELECT id, category_number AS "categoryNumber", business_code AS "businessCode", name, description, active, created_at AS "createdAt", updated_at AS "updatedAt", version
         FROM radiology_service_categories
         WHERE ${whereSql}
         ORDER BY ${orderBy} ${direction}
         LIMIT $${values.length - 1} OFFSET $${values.length}`,
        ...values
      );
      const total = await (this.client as any).$queryRawUnsafe(
        `SELECT COUNT(*)::int AS count FROM radiology_service_categories WHERE ${whereSql}`,
        ...countValues
      );
      return { content, totalElements: total[0]?.count ?? 0 };
    }
    const where = {
      hospitalId,
      deletedAt: null,
      active: input.active,
      ...(input.search
        ? {
            OR: [
              { categoryNumber: { contains: input.search, mode: "insensitive" } },
              { businessCode: { contains: input.search, mode: "insensitive" } },
              { name: { contains: input.search, mode: "insensitive" } }
            ]
          }
        : {})
    };
    const findMany = (this.client as any).radiologyServiceCategory.findMany({
      where,
      skip: input.page * input.size,
      take: input.size,
      orderBy: { [input.sortBy ?? "name"]: input.sortDirection ?? "asc" }
    });
    const count = (this.client as any).radiologyServiceCategory.count({ where });
    const [content, totalElements] =
      "$transaction" in this.client
        ? await (this.client as any).$transaction([findMany, count])
        : await Promise.all([findMany, count]);
    return { content, totalElements };
  }

  public findCategoryById(hospitalId: string, id: string) {
    if (!(this.client as any).radiologyServiceCategory) {
      return this.queryOne(
        `SELECT id, category_number AS "categoryNumber", business_code AS "businessCode", name, description, active, created_at AS "createdAt", updated_at AS "updatedAt", version
         FROM radiology_service_categories WHERE id = $1 AND hospital_id = $2 LIMIT 1`,
        id,
        hospitalId
      );
    }
    return (this.client as any).radiologyServiceCategory.findFirst({ where: { id, hospitalId } });
  }

  public findCategoryByBusinessCode(hospitalId: string, businessCode: string) {
    if (!(this.client as any).radiologyServiceCategory) {
      return this.queryOne(
        `SELECT id, category_number AS "categoryNumber", business_code AS "businessCode", name, description, active, created_at AS "createdAt", updated_at AS "updatedAt", version
         FROM radiology_service_categories WHERE hospital_id = $1 AND business_code = $2 AND deleted_at IS NULL LIMIT 1`,
        hospitalId,
        businessCode
      );
    }
    return (this.client as any).radiologyServiceCategory.findFirst({
      where: { hospitalId, businessCode, deletedAt: null }
    });
  }

  public findCategoryByName(hospitalId: string, name: string) {
    if (!(this.client as any).radiologyServiceCategory) {
      return this.queryOne(
        `SELECT id, category_number AS "categoryNumber", business_code AS "businessCode", name, description, active, created_at AS "createdAt", updated_at AS "updatedAt", version
         FROM radiology_service_categories WHERE hospital_id = $1 AND name = $2 AND deleted_at IS NULL LIMIT 1`,
        hospitalId,
        name
      );
    }
    return (this.client as any).radiologyServiceCategory.findFirst({
      where: { hospitalId, name, deletedAt: null }
    });
  }

  public createCategory(data: Record<string, unknown>) {
    if (!(this.client as any).radiologyServiceCategory) {
      return this.queryOne(
        `INSERT INTO radiology_service_categories (hospital_id, category_number, business_code, name, description, active, created_by)
         VALUES ($1,$2,$3,$4,$5,$6,$7)
         RETURNING id, category_number AS "categoryNumber", business_code AS "businessCode", name, description, active, created_at AS "createdAt", updated_at AS "updatedAt", version`,
        data.hospitalId,
        data.categoryNumber,
        data.businessCode,
        data.name,
        data.description ?? null,
        data.active ?? true,
        data.createdBy
      );
    }
    return (this.client as any).radiologyServiceCategory.create({ data });
  }

  public updateCategory(
    hospitalId: string,
    id: string,
    expectedVersion: number,
    data: Record<string, unknown>
  ) {
    if (!(this.client as any).radiologyServiceCategory) {
      return this.queryOne(
        `UPDATE radiology_service_categories SET
           business_code = COALESCE($4, business_code),
           name = COALESCE($5, name),
           description = COALESCE($6, description),
           active = COALESCE($7, active),
           deleted_at = $8,
           deleted_by = $9,
           updated_by = $10,
           version = version + 1
         WHERE hospital_id = $1 AND id = $2 AND version = $3
         RETURNING id, category_number AS "categoryNumber", business_code AS "businessCode", name, description, active, created_at AS "createdAt", updated_at AS "updatedAt", version`,
        hospitalId,
        id,
        expectedVersion,
        data.businessCode ?? null,
        data.name ?? null,
        data.description ?? null,
        data.active ?? null,
        data.deletedAt ?? null,
        data.deletedBy ?? null,
        data.updatedBy ?? null
      );
    }
    return (this.client as any).radiologyServiceCategory.update({
      where: { id, hospitalId, version: expectedVersion },
      data: { ...data, version: { increment: 1 } }
    });
  }

  public softDeleteCategory(
    hospitalId: string,
    id: string,
    expectedVersion: number,
    actorUserId: string
  ) {
    return this.updateCategory(hospitalId, id, expectedVersion, {
      active: false,
      updatedBy: actorUserId
    });
  }

  public reactivateCategory(
    hospitalId: string,
    id: string,
    expectedVersion: number,
    actorUserId: string
  ) {
    return this.updateCategory(hospitalId, id, expectedVersion, {
      active: true,
      deletedAt: null,
      deletedBy: null,
      updatedBy: actorUserId
    });
  }

  public countActiveServicesForCategory(hospitalId: string, categoryId: string) {
    if (!(this.client as any).radiologyService) {
      return this.queryOne<{ count: number }>(
        `SELECT COUNT(*)::int AS count FROM radiology_services WHERE hospital_id = $1 AND category_id = $2 AND active = true AND deleted_at IS NULL`,
        hospitalId,
        categoryId
      ).then((row) => row?.count ?? 0);
    }
    return (this.client as any).radiologyService.count({
      where: { hospitalId, categoryId, active: true, deletedAt: null }
    });
  }

  public async searchServices(hospitalId: string, input: SearchRadiologyServicesDto) {
    if (!(this.client as any).radiologyService) {
      const clauses = ["s.hospital_id = $1", "s.deleted_at IS NULL"];
      const values: unknown[] = [hospitalId];
      const add = (clause: string, value: unknown) => {
        values.push(value);
        clauses.push(clause.replace("?", `$${values.length}`));
      };
      if (input.search) {
        values.push(`%${input.search}%`);
        clauses.push(
          `(s.service_number ILIKE $${values.length} OR s.service_name ILIKE $${values.length} OR s.short_name ILIKE $${values.length} OR c.name ILIKE $${values.length} OR c.business_code ILIKE $${values.length} OR d.name ILIKE $${values.length} OR d.dept_code ILIKE $${values.length})`
        );
      }
      if (input.categoryId) add("s.category_id = ?", input.categoryId);
      if (input.departmentId) add("s.department_id = ?", input.departmentId);
      if (input.status) add("s.status = ?", input.status);
      if (input.active !== undefined) add("s.active = ?", input.active);
      if (input.requiresContrast !== undefined)
        add("s.requires_contrast = ?", input.requiresContrast);
      if (input.requiresFasting !== undefined) add("s.requires_fasting = ?", input.requiresFasting);
      if (input.requiresConsent !== undefined) add("s.requires_consent = ?", input.requiresConsent);
      const orderBy = [
        "createdAt",
        "updatedAt",
        "serviceName",
        "serviceNumber",
        "displayOrder"
      ].includes(input.sortBy ?? "")
        ? String(input.sortBy)
            .replace("createdAt", "s.created_at")
            .replace("updatedAt", "s.updated_at")
            .replace("serviceName", "s.service_name")
            .replace("serviceNumber", "s.service_number")
            .replace("displayOrder", "s.display_order")
        : "s.display_order";
      const direction = input.sortDirection === "desc" ? "DESC" : "ASC";
      values.push(input.size, input.page * input.size);
      const whereSql = clauses.join(" AND ");
      const content = await (this.client as any).$queryRawUnsafe(
        `SELECT s.id, s.service_number AS "serviceNumber", s.service_name AS "serviceName", s.short_name AS "shortName",
                s.category_id AS "categoryId", s.department_id AS "departmentId",
                s.clinical_description AS "clinicalDescription", s.preparation_instructions AS "preparationInstructions",
                s.estimated_duration_minutes AS "estimatedDurationMinutes", s.turnaround_time_minutes AS "turnaroundTimeMinutes",
                s.requires_contrast AS "requiresContrast", s.requires_fasting AS "requiresFasting", s.requires_consent AS "requiresConsent",
                s.gender_restriction AS "genderRestriction", s.min_age_years AS "minAgeYears", s.max_age_years AS "maxAgeYears",
                s.default_priority AS "defaultPriority", s.default_notes AS "defaultNotes", s.status, s.display_order AS "displayOrder",
                s.active, s.created_at AS "createdAt", s.updated_at AS "updatedAt", s.version,
                CASE WHEN c.id IS NULL THEN NULL ELSE json_build_object('categoryNumber', c.category_number, 'businessCode', c.business_code, 'name', c.name) END AS category,
                CASE WHEN d.id IS NULL THEN NULL ELSE json_build_object('deptCode', d.dept_code, 'name', d.name) END AS department
         FROM radiology_services s
         JOIN radiology_service_categories c ON c.id = s.category_id
         LEFT JOIN departments d ON d.id = s.department_id
         WHERE ${whereSql}
         ORDER BY ${orderBy} ${direction}, s.service_name ASC
         LIMIT $${values.length - 1} OFFSET $${values.length}`,
        ...values
      );
      const countValues = values.slice(0, -2);
      const total = await (this.client as any).$queryRawUnsafe(
        `SELECT COUNT(*)::int AS count
         FROM radiology_services s
         JOIN radiology_service_categories c ON c.id = s.category_id
         LEFT JOIN departments d ON d.id = s.department_id
         WHERE ${whereSql}`,
        ...countValues
      );
      return { content, totalElements: total[0]?.count ?? 0 };
    }
    const where = {
      hospitalId,
      categoryId: input.categoryId,
      departmentId: input.departmentId,
      status: input.status,
      active: input.active,
      requiresContrast: input.requiresContrast,
      requiresFasting: input.requiresFasting,
      requiresConsent: input.requiresConsent,
      deletedAt: null,
      ...(input.search
        ? {
            OR: [
              { serviceNumber: { contains: input.search, mode: "insensitive" } },
              { serviceName: { contains: input.search, mode: "insensitive" } },
              { shortName: { contains: input.search, mode: "insensitive" } },
              { category: { name: { contains: input.search, mode: "insensitive" } } },
              { category: { businessCode: { contains: input.search, mode: "insensitive" } } },
              { department: { name: { contains: input.search, mode: "insensitive" } } },
              { department: { deptCode: { contains: input.search, mode: "insensitive" } } }
            ]
          }
        : {})
    };
    const findMany = (this.client as any).radiologyService.findMany({
      where,
      skip: input.page * input.size,
      take: input.size,
      orderBy: [
        { [input.sortBy ?? "displayOrder"]: input.sortDirection ?? "asc" },
        { serviceName: "asc" }
      ],
      include: serviceInclude
    });
    const count = (this.client as any).radiologyService.count({ where });
    const [content, totalElements] =
      "$transaction" in this.client
        ? await (this.client as any).$transaction([findMany, count])
        : await Promise.all([findMany, count]);
    return { content, totalElements };
  }

  public findServiceById(hospitalId: string, id: string) {
    if (!(this.client as any).radiologyService) {
      return this.queryOne(
        `SELECT s.id, s.service_number AS "serviceNumber", s.service_name AS "serviceName", s.short_name AS "shortName",
                s.category_id AS "categoryId", s.department_id AS "departmentId", s.clinical_description AS "clinicalDescription",
                s.preparation_instructions AS "preparationInstructions", s.estimated_duration_minutes AS "estimatedDurationMinutes",
                s.turnaround_time_minutes AS "turnaroundTimeMinutes", s.requires_contrast AS "requiresContrast",
                s.requires_fasting AS "requiresFasting", s.requires_consent AS "requiresConsent", s.gender_restriction AS "genderRestriction",
                s.min_age_years AS "minAgeYears", s.max_age_years AS "maxAgeYears", s.default_priority AS "defaultPriority",
                s.default_notes AS "defaultNotes", s.status, s.display_order AS "displayOrder", s.active,
                s.created_at AS "createdAt", s.updated_at AS "updatedAt", s.version,
                json_build_object('categoryNumber', c.category_number, 'businessCode', c.business_code, 'name', c.name) AS category,
                CASE WHEN d.id IS NULL THEN NULL ELSE json_build_object('deptCode', d.dept_code, 'name', d.name) END AS department
         FROM radiology_services s
         JOIN radiology_service_categories c ON c.id = s.category_id
         LEFT JOIN departments d ON d.id = s.department_id
         WHERE s.id = $1 AND s.hospital_id = $2 LIMIT 1`,
        id,
        hospitalId
      );
    }
    return (this.client as any).radiologyService.findFirst({
      where: { id, hospitalId },
      include: serviceInclude
    });
  }

  public findServiceByServiceNumber(hospitalId: string, serviceNumber: string) {
    if (!(this.client as any).radiologyService) {
      return this.queryOne(
        `SELECT s.id, s.service_number AS "serviceNumber", s.service_name AS "serviceName", s.short_name AS "shortName",
                s.category_id AS "categoryId", s.department_id AS "departmentId", s.clinical_description AS "clinicalDescription",
                s.preparation_instructions AS "preparationInstructions", s.estimated_duration_minutes AS "estimatedDurationMinutes",
                s.turnaround_time_minutes AS "turnaroundTimeMinutes", s.requires_contrast AS "requiresContrast",
                s.requires_fasting AS "requiresFasting", s.requires_consent AS "requiresConsent", s.gender_restriction AS "genderRestriction",
                s.min_age_years AS "minAgeYears", s.max_age_years AS "maxAgeYears", s.default_priority AS "defaultPriority",
                s.default_notes AS "defaultNotes", s.status, s.display_order AS "displayOrder", s.active,
                s.created_at AS "createdAt", s.updated_at AS "updatedAt", s.version,
                json_build_object('categoryNumber', c.category_number, 'businessCode', c.business_code, 'name', c.name) AS category,
                CASE WHEN d.id IS NULL THEN NULL ELSE json_build_object('deptCode', d.dept_code, 'name', d.name) END AS department
         FROM radiology_services s
         JOIN radiology_service_categories c ON c.id = s.category_id
         LEFT JOIN departments d ON d.id = s.department_id
         WHERE UPPER(s.service_number) = UPPER($1) AND s.hospital_id = $2 LIMIT 1`,
        serviceNumber,
        hospitalId
      );
    }
    return (this.client as any).radiologyService.findFirst({
      where: { hospitalId, serviceNumber: { equals: serviceNumber, mode: "insensitive" } },
      include: serviceInclude
    });
  }

  public findServiceByName(hospitalId: string, serviceName: string) {
    if (!(this.client as any).radiologyService) {
      return this.queryOne(
        `SELECT id, service_number AS "serviceNumber", service_name AS "serviceName", category_id AS "categoryId", department_id AS "departmentId", active, status, version
         FROM radiology_services WHERE hospital_id = $1 AND service_name = $2 AND deleted_at IS NULL LIMIT 1`,
        hospitalId,
        serviceName
      );
    }
    return (this.client as any).radiologyService.findFirst({
      where: { hospitalId, serviceName, deletedAt: null },
      include: serviceInclude
    });
  }

  public createService(data: Record<string, unknown>) {
    if (!(this.client as any).radiologyService) {
      return this.queryOne(
        `INSERT INTO radiology_services (
          hospital_id, service_number, category_id, department_id, service_name, short_name, clinical_description,
          preparation_instructions, estimated_duration_minutes, turnaround_time_minutes, requires_contrast,
          requires_fasting, requires_consent, gender_restriction, min_age_years, max_age_years,
          default_priority, default_notes, status, display_order, active, created_by
        ) VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13,$14,$15,$16,$17,$18,$19,$20,$21,$22)
        RETURNING id`,
        data.hospitalId,
        data.serviceNumber,
        data.categoryId,
        data.departmentId ?? null,
        data.serviceName,
        data.shortName ?? null,
        data.clinicalDescription ?? null,
        data.preparationInstructions ?? null,
        data.estimatedDurationMinutes ?? null,
        data.turnaroundTimeMinutes ?? null,
        data.requiresContrast ?? false,
        data.requiresFasting ?? false,
        data.requiresConsent ?? false,
        data.genderRestriction ?? null,
        data.minAgeYears ?? null,
        data.maxAgeYears ?? null,
        data.defaultPriority ?? "ROUTINE",
        data.defaultNotes ?? null,
        data.status ?? "ACTIVE",
        data.displayOrder ?? 0,
        data.active ?? true,
        data.createdBy
      ).then((row) => this.findServiceById(String(data.hospitalId), String(row?.id)));
    }
    return (this.client as any).radiologyService.create({ data, include: serviceInclude });
  }

  public updateService(
    hospitalId: string,
    id: string,
    expectedVersion: number,
    data: Record<string, unknown>
  ) {
    if (!(this.client as any).radiologyService) {
      return this.queryOne(
        `UPDATE radiology_services SET
          category_id = COALESCE($4, category_id), department_id = COALESCE($5, department_id), service_name = COALESCE($6, service_name),
          short_name = COALESCE($7, short_name), clinical_description = COALESCE($8, clinical_description), preparation_instructions = COALESCE($9, preparation_instructions),
          estimated_duration_minutes = COALESCE($10, estimated_duration_minutes), turnaround_time_minutes = COALESCE($11, turnaround_time_minutes), requires_contrast = COALESCE($12, requires_contrast),
          requires_fasting = COALESCE($13, requires_fasting), requires_consent = COALESCE($14, requires_consent),
          gender_restriction = COALESCE($15, gender_restriction), min_age_years = COALESCE($16, min_age_years), max_age_years = COALESCE($17, max_age_years), default_priority = COALESCE($18, default_priority),
          default_notes = COALESCE($19, default_notes), status = COALESCE($20, status), display_order = COALESCE($21, display_order),
          active = COALESCE($22, active), deleted_at = $23, deleted_by = $24, updated_by = $25, version = version + 1
         WHERE hospital_id = $1 AND id = $2 AND version = $3
         RETURNING id`,
        hospitalId,
        id,
        expectedVersion,
        data.categoryId ?? null,
        data.departmentId ?? null,
        data.serviceName ?? null,
        data.shortName ?? null,
        data.clinicalDescription ?? null,
        data.preparationInstructions ?? null,
        data.estimatedDurationMinutes ?? null,
        data.turnaroundTimeMinutes ?? null,
        data.requiresContrast ?? null,
        data.requiresFasting ?? null,
        data.requiresConsent ?? null,
        data.genderRestriction ?? null,
        data.minAgeYears ?? null,
        data.maxAgeYears ?? null,
        data.defaultPriority ?? null,
        data.defaultNotes ?? null,
        data.status ?? null,
        data.displayOrder ?? null,
        data.active ?? null,
        data.deletedAt ?? null,
        data.deletedBy ?? null,
        data.updatedBy ?? null
      ).then(() => this.findServiceById(hospitalId, id));
    }
    return (this.client as any).radiologyService.update({
      where: { id, hospitalId, version: expectedVersion },
      data: { ...data, version: { increment: 1 } },
      include: serviceInclude
    });
  }

  public softDeleteService(
    hospitalId: string,
    id: string,
    expectedVersion: number,
    actorUserId: string
  ) {
    return this.updateService(hospitalId, id, expectedVersion, {
      active: false,
      status: "INACTIVE",
      updatedBy: actorUserId
    });
  }

  public reactivateService(
    hospitalId: string,
    id: string,
    expectedVersion: number,
    actorUserId: string
  ) {
    return this.updateService(hospitalId, id, expectedVersion, {
      active: true,
      status: "ACTIVE",
      deletedAt: null,
      deletedBy: null,
      updatedBy: actorUserId
    });
  }

  private async queryOne<TResult = Record<string, unknown>>(
    query: string,
    ...values: unknown[]
  ): Promise<TResult | null> {
    const rows = (await (this.client as any).$queryRawUnsafe(query, ...values)) as TResult[];
    return rows[0] ?? null;
  }
}
