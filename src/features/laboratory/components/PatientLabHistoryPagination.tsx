import { Pagination, Select } from '../../../components/shared';
import { LABORATORY_LIMITS } from '../constants';

interface PatientLabHistoryPaginationProps {
  readonly currentPage: number;
  readonly disabled?: boolean;
  readonly pageSize: number;
  readonly totalPages: number;
  readonly onPageChange: (page: number) => void;
  readonly onPageSizeChange: (size: number) => void;
}

const pageSizeOptions = [
  10,
  LABORATORY_LIMITS.DEFAULT_PAGE_SIZE,
  50,
  LABORATORY_LIMITS.MAX_PAGE_SIZE,
].map((size) => ({
  label: `${size} per page`,
  value: String(size),
}));

export function PatientLabHistoryPagination({
  currentPage,
  disabled = false,
  onPageChange,
  onPageSizeChange,
  pageSize,
  totalPages,
}: PatientLabHistoryPaginationProps) {
  return (
    <div className="flex flex-wrap items-end justify-between gap-4">
      <Select
        aria-label="Rows per page"
        label="Rows"
        value={String(pageSize)}
        options={pageSizeOptions}
        onChange={(event) => onPageSizeChange(Number(event.target.value))}
        disabled={disabled}
      />
      <Pagination
        currentPage={currentPage}
        totalPages={totalPages}
        disabled={disabled}
        onPageChange={onPageChange}
      />
    </div>
  );
}
