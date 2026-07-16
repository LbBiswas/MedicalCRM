export interface BaseDto {
  readonly id: string;
  readonly createdAt?: string;
  readonly updatedAt?: string;
}

export interface PaginatedDto<TItem> {
  readonly content: readonly TItem[];
  readonly page: number;
  readonly pageNumber: number;
  readonly size: number;
  readonly pageSize: number;
  readonly totalElements: number;
  readonly totalPages: number;
  readonly first: boolean;
  readonly last: boolean;
  readonly hasNext: boolean;
  readonly hasPrevious: boolean;
}
