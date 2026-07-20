interface PaginationProps {
  page: number;
  size: number;
  totalElements: number;
  totalPages: number;
  pageSizeOptions?: readonly number[];
  onPageChange: (page: number) => void;
  onPageSizeChange?: (size: number) => void;
}

export default function Pagination({
  page,
  size,
  totalElements,
  totalPages,
  pageSizeOptions = [10, 20, 30],
  onPageChange,
  onPageSizeChange,
}: PaginationProps) {
  const currentPageDisplay = totalPages === 0 ? 0 : page + 1;
  const canGoPrevious = page > 0;
  const canGoNext = page < totalPages - 1;

  return (
    <nav
      className="bg-white rounded-lg shadow-sm border border-gray-200 p-4"
      aria-label="Pagination"
    >
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-center space-x-4">
          <button
            type="button"
            onClick={() => onPageChange(page - 1)}
            disabled={!canGoPrevious}
            className="px-4 py-2 text-sm font-medium text-gray-700 bg-white border border-gray-300 rounded-md hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2"
            aria-label="Go to previous page"
          >
            Previous
          </button>

          <span className="text-sm text-gray-700" aria-live="polite">
            Page {currentPageDisplay} of {totalPages}
          </span>

          <button
            type="button"
            onClick={() => onPageChange(page + 1)}
            disabled={!canGoNext}
            className="px-4 py-2 text-sm font-medium text-gray-700 bg-white border border-gray-300 rounded-md hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2"
            aria-label="Go to next page"
          >
            Next
          </button>
        </div>

        <div className="flex items-center justify-between gap-4 sm:justify-end">
          {onPageSizeChange && (
            <label className="flex items-center space-x-2 text-sm text-gray-700">
              <span>Rows per page:</span>
              <select
                value={size}
                onChange={(event) => onPageSizeChange(Number(event.target.value))}
                className="px-3 py-1 text-sm border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              >
                {pageSizeOptions.map((option) => (
                  <option key={option} value={option}>
                    {option} / page
                  </option>
                ))}
              </select>
            </label>
          )}

          <div className="text-sm text-gray-500">
            Total: {totalElements.toLocaleString()}
          </div>
        </div>
      </div>
    </nav>
  );
}
