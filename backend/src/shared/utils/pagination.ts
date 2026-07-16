import type { PaginatedDto } from "../types/base-dto";

export interface PaginationInput {
  readonly page?: number;
  readonly size?: number;
}

export function normalizePagination(input: PaginationInput): Required<PaginationInput> {
  const page = Math.max(0, input.page ?? 0);
  const size = Math.min(100, Math.max(1, input.size ?? 10));

  return { page, size };
}

export function createPaginatedDto<TItem>(
  items: readonly TItem[],
  page: number,
  size: number,
  totalElements: number
): PaginatedDto<TItem> {
  const totalPages = Math.max(1, Math.ceil(totalElements / size));

  return {
    content: items,
    page,
    pageNumber: page,
    size,
    pageSize: size,
    totalElements,
    totalPages,
    first: page === 0,
    last: page >= totalPages - 1,
    hasNext: page < totalPages - 1,
    hasPrevious: page > 0
  };
}
