import type { PaginatedDto } from "../types/base-dto";
import { createPaginatedDto } from "../utils/pagination";
import type { MasterDataDto, MasterDataRecord, MasterDataSearchInput } from "./master-data.types";

export function mapMasterDataRecord(record: MasterDataRecord): MasterDataDto {
  return {
    id: record.id,
    code: record.code,
    name: record.name,
    description: record.description,
    status: record.status,
    createdAt: record.createdAt.toISOString(),
    updatedAt: record.updatedAt.toISOString(),
    deletedAt: record.deletedAt?.toISOString() ?? null,
    createdBy: record.createdBy,
    updatedBy: record.updatedBy
  };
}

export function mapMasterDataPage<TRecord extends MasterDataRecord, TDto extends MasterDataDto>(
  records: readonly TRecord[],
  input: Pick<MasterDataSearchInput, "page" | "size">,
  totalElements: number,
  mapper: (record: TRecord) => TDto
): PaginatedDto<TDto> {
  return createPaginatedDto(records.map(mapper), input.page, input.size, totalElements);
}
