import { Pagination } from '../../../components/shared';
import type { PaginatedBillingServiceVersionsDto } from '../types';

interface BillingServicePaginationProps {
  readonly disabled?: boolean;
  readonly onPageChange: (page: number) => void;
  readonly page: PaginatedBillingServiceVersionsDto;
}

export function BillingServicePagination({
  disabled = false,
  onPageChange,
  page,
}: BillingServicePaginationProps) {
  if (page.totalPages <= 1) return null;

  return (
    <Pagination
      currentPage={page.page + 1}
      disabled={disabled}
      onPageChange={(nextPage) => onPageChange(nextPage - 1)}
      totalPages={page.totalPages}
    />
  );
}
