/* eslint-disable @typescript-eslint/no-explicit-any, @typescript-eslint/no-unsafe-assignment, @typescript-eslint/no-unsafe-call, @typescript-eslint/no-unsafe-member-access */
import type {
  RadiologyServiceCategoryResponseDto,
  RadiologyServiceResponseDto
} from "./radiology-service-master.dto";

export function mapRadiologyServiceCategory(record: any): RadiologyServiceCategoryResponseDto {
  return {
    id: record.id,
    categoryNumber: record.categoryNumber,
    businessCode: record.businessCode,
    name: record.name,
    description: record.description,
    active: record.active,
    createdAt: record.createdAt.toISOString(),
    updatedAt: record.updatedAt.toISOString(),
    version: record.version
  };
}

export function mapRadiologyService(record: any): RadiologyServiceResponseDto {
  return {
    id: record.id,
    serviceNumber: record.serviceNumber,
    serviceName: record.serviceName,
    shortName: record.shortName,
    categoryId: record.categoryId,
    category: record.category
      ? {
          categoryNumber: record.category.categoryNumber,
          businessCode: record.category.businessCode,
          name: record.category.name
        }
      : null,
    departmentId: record.departmentId,
    department: record.department
      ? {
          deptCode: record.department.deptCode,
          name: record.department.name
        }
      : null,
    clinicalDescription: record.clinicalDescription,
    preparationInstructions: record.preparationInstructions,
    estimatedDurationMinutes: record.estimatedDurationMinutes,
    turnaroundTimeMinutes: record.turnaroundTimeMinutes,
    requiresContrast: record.requiresContrast,
    requiresFasting: record.requiresFasting,
    requiresConsent: record.requiresConsent,
    genderRestriction: record.genderRestriction,
    minAgeYears: record.minAgeYears,
    maxAgeYears: record.maxAgeYears,
    defaultPriority: record.defaultPriority,
    defaultNotes: record.defaultNotes,
    status: record.status,
    displayOrder: record.displayOrder,
    active: record.active,
    createdAt: record.createdAt.toISOString(),
    updatedAt: record.updatedAt.toISOString(),
    version: record.version
  };
}
