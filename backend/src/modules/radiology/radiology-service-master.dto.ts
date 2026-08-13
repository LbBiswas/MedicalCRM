import type { RadiologyPriority } from "./radiology.types";

export interface CreateRadiologyServiceCategoryDto {
  readonly businessCode: string;
  readonly name: string;
  readonly description?: string;
  readonly active?: boolean;
}

export interface UpdateRadiologyServiceCategoryDto {
  readonly businessCode?: string;
  readonly name?: string;
  readonly description?: string | null;
  readonly active?: boolean;
  readonly expectedVersion: number;
}

export interface SearchRadiologyServiceCategoriesDto {
  readonly search?: string;
  readonly active?: boolean;
  readonly page: number;
  readonly size: number;
  readonly sortBy?: "createdAt" | "updatedAt" | "name" | "businessCode" | "categoryNumber";
  readonly sortDirection?: "asc" | "desc";
}

export interface CreateRadiologyServiceDto {
  readonly serviceName: string;
  readonly shortName?: string;
  readonly categoryId: string;
  readonly departmentId?: string;
  readonly clinicalDescription?: string;
  readonly preparationInstructions?: string;
  readonly estimatedDurationMinutes?: number;
  readonly turnaroundTimeMinutes?: number;
  readonly requiresContrast?: boolean;
  readonly requiresFasting?: boolean;
  readonly requiresConsent?: boolean;
  readonly genderRestriction?: string;
  readonly minAgeYears?: number;
  readonly maxAgeYears?: number;
  readonly defaultPriority?: RadiologyPriority;
  readonly defaultNotes?: string;
  readonly status?: "ACTIVE" | "INACTIVE";
  readonly displayOrder?: number;
  readonly active?: boolean;
}

export interface UpdateRadiologyServiceDto {
  readonly serviceName?: string;
  readonly categoryId?: string;
  readonly departmentId?: string | null;
  readonly shortName?: string | null;
  readonly clinicalDescription?: string | null;
  readonly preparationInstructions?: string | null;
  readonly estimatedDurationMinutes?: number;
  readonly turnaroundTimeMinutes?: number;
  readonly requiresContrast?: boolean;
  readonly requiresFasting?: boolean;
  readonly requiresConsent?: boolean;
  readonly genderRestriction?: string | null;
  readonly minAgeYears?: number;
  readonly maxAgeYears?: number;
  readonly defaultPriority?: RadiologyPriority;
  readonly defaultNotes?: string | null;
  readonly status?: "ACTIVE" | "INACTIVE";
  readonly displayOrder?: number;
  readonly active?: boolean;
  readonly expectedVersion: number;
}

export interface SearchRadiologyServicesDto {
  readonly search?: string;
  readonly categoryId?: string;
  readonly departmentId?: string;
  readonly status?: "ACTIVE" | "INACTIVE";
  readonly active?: boolean;
  readonly requiresContrast?: boolean;
  readonly requiresFasting?: boolean;
  readonly requiresConsent?: boolean;
  readonly page: number;
  readonly size: number;
  readonly sortBy?: "createdAt" | "updatedAt" | "serviceName" | "serviceNumber" | "displayOrder";
  readonly sortDirection?: "asc" | "desc";
}

export interface RadiologyServiceCategoryResponseDto {
  readonly id: string;
  readonly categoryNumber: string;
  readonly businessCode: string;
  readonly name: string;
  readonly description: string | null;
  readonly active: boolean;
  readonly createdAt: string;
  readonly updatedAt: string;
  readonly version: number;
}

export interface RadiologyServiceResponseDto {
  readonly id: string;
  readonly serviceNumber: string;
  readonly serviceName: string;
  readonly shortName: string | null;
  readonly categoryId: string;
  readonly category: {
    readonly categoryNumber: string;
    readonly businessCode: string;
    readonly name: string;
  } | null;
  readonly departmentId: string | null;
  readonly department: { readonly deptCode: string; readonly name: string } | null;
  readonly clinicalDescription: string | null;
  readonly preparationInstructions: string | null;
  readonly estimatedDurationMinutes: number | null;
  readonly turnaroundTimeMinutes: number | null;
  readonly requiresContrast: boolean;
  readonly requiresFasting: boolean;
  readonly requiresConsent: boolean;
  readonly genderRestriction: string | null;
  readonly minAgeYears: number | null;
  readonly maxAgeYears: number | null;
  readonly defaultPriority: string;
  readonly defaultNotes: string | null;
  readonly status: string;
  readonly displayOrder: number;
  readonly active: boolean;
  readonly createdAt: string;
  readonly updatedAt: string;
  readonly version: number;
}
