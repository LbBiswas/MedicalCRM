import type { PaginatedDto } from "../types/base-dto";

export const MASTER_DATA_STATUSES = ["ACTIVE", "INACTIVE"] as const;
export type MasterDataStatus = (typeof MASTER_DATA_STATUSES)[number];

export const MASTER_DATA_SORT_FIELDS = [
  "code",
  "name",
  "status",
  "createdAt",
  "updatedAt"
] as const;
export type MasterDataSortField = (typeof MASTER_DATA_SORT_FIELDS)[number];

export const MASTER_DATA_SORT_DIRECTIONS = ["asc", "desc"] as const;
export type MasterDataSortDirection = (typeof MASTER_DATA_SORT_DIRECTIONS)[number];

export const MASTER_DATA_PERMISSION_ACTIONS = ["create", "read", "update", "delete"] as const;
export type MasterDataPermissionAction = (typeof MASTER_DATA_PERMISSION_ACTIONS)[number];

export interface MasterDataAuditFields {
  readonly createdAt: Date;
  readonly updatedAt: Date;
  readonly deletedAt: Date | null;
  readonly createdBy: string | null;
  readonly updatedBy: string | null;
}

export interface MasterDataRecord extends MasterDataAuditFields {
  readonly id: string;
  readonly hospitalId: string;
  readonly code: string;
  readonly name: string;
  readonly description: string | null;
  readonly status: MasterDataStatus;
}

export interface MasterDataDto {
  readonly id: string;
  readonly code: string;
  readonly name: string;
  readonly description: string | null;
  readonly status: MasterDataStatus;
  readonly createdAt: string;
  readonly updatedAt: string;
  readonly deletedAt: string | null;
  readonly createdBy: string | null;
  readonly updatedBy: string | null;
}

export interface MasterDataSearchInput {
  readonly hospitalId: string;
  readonly search?: string;
  readonly status?: MasterDataStatus;
  readonly page: number;
  readonly size: number;
  readonly sortBy: MasterDataSortField;
  readonly sortDirection: MasterDataSortDirection;
}

export interface MasterDataCreateInput {
  readonly code: string;
  readonly name: string;
  readonly description?: string;
  readonly status: MasterDataStatus;
}

export interface MasterDataUpdateInput {
  readonly code?: string;
  readonly name?: string;
  readonly description?: string | null;
  readonly status?: MasterDataStatus;
}

export interface MasterDataActorContext {
  readonly hospitalId: string;
  readonly userId: string;
}

export interface MasterDataRepositorySearchInput {
  readonly hospitalId: string;
  readonly search?: string;
  readonly status?: MasterDataStatus;
  readonly skip: number;
  readonly take: number;
  readonly sortBy: MasterDataSortField;
  readonly sortDirection: MasterDataSortDirection;
}

export interface MasterDataRepositoryResult<TRecord extends MasterDataRecord> {
  readonly content: readonly TRecord[];
  readonly totalElements: number;
}

export interface MasterDataRepositoryPort<
  TRecord extends MasterDataRecord,
  TCreateInput extends MasterDataCreateInput,
  TUpdateInput extends MasterDataUpdateInput
> {
  search(input: MasterDataRepositorySearchInput): Promise<MasterDataRepositoryResult<TRecord>>;
  findById(hospitalId: string, id: string): Promise<TRecord | null>;
  findByCode(hospitalId: string, code: string): Promise<TRecord | null>;
  create(input: TCreateInput, context: MasterDataActorContext): Promise<TRecord>;
  update(
    hospitalId: string,
    id: string,
    input: TUpdateInput,
    context: MasterDataActorContext
  ): Promise<TRecord>;
  softDelete(hospitalId: string, id: string, context: MasterDataActorContext): Promise<TRecord>;
}

export interface MasterDataServicePort<
  TDto extends MasterDataDto,
  TCreateInput extends MasterDataCreateInput,
  TUpdateInput extends MasterDataUpdateInput
> {
  search(input: MasterDataSearchInput): Promise<PaginatedDto<TDto>>;
  get(hospitalId: string, id: string): Promise<TDto>;
  create(input: TCreateInput, context: MasterDataActorContext): Promise<TDto>;
  update(
    hospitalId: string,
    id: string,
    input: TUpdateInput,
    context: MasterDataActorContext
  ): Promise<TDto>;
  softDelete(hospitalId: string, id: string, context: MasterDataActorContext): Promise<void>;
}
