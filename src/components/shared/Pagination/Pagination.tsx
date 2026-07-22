import { ChevronsLeft, ChevronsRight } from 'lucide-react';
import { forwardRef } from 'react';
import { Button } from '../Button';
import type { PaginationProps } from './Pagination.types';

export const Pagination = forwardRef<HTMLDivElement, PaginationProps>(
  ({ className = '', currentPage, disabled = false, onPageChange, totalPages, ...props }, ref) => {
    const isFirstPage = currentPage <= 1;
    const isLastPage = currentPage >= totalPages;
    const canNavigate = !disabled && totalPages > 0;

    return (
      <nav
        ref={ref}
        className={`flex flex-wrap items-center justify-between gap-3 ${className}`}
        aria-label="Pagination"
        {...props}
      >
        <div className="flex items-center gap-2">
          <Button
            variant="secondary"
            size="sm"
            disabled={!canNavigate || isFirstPage}
            onClick={() => onPageChange(1)}
            aria-label="First page"
          >
            <ChevronsLeft className="h-4 w-4" aria-hidden="true" />
          </Button>
          <Button
            variant="secondary"
            size="sm"
            disabled={!canNavigate || isFirstPage}
            onClick={() => onPageChange(currentPage - 1)}
          >
            Previous
          </Button>
        </div>
        <span className="text-sm text-gray-600" aria-live="polite">
          Page {totalPages === 0 ? 0 : currentPage} of {totalPages}
        </span>
        <div className="flex items-center gap-2">
          <Button
            variant="secondary"
            size="sm"
            disabled={!canNavigate || isLastPage}
            onClick={() => onPageChange(currentPage + 1)}
          >
            Next
          </Button>
          <Button
            variant="secondary"
            size="sm"
            disabled={!canNavigate || isLastPage}
            onClick={() => onPageChange(totalPages)}
            aria-label="Last page"
          >
            <ChevronsRight className="h-4 w-4" aria-hidden="true" />
          </Button>
        </div>
      </nav>
    );
  }
);

Pagination.displayName = 'Pagination';
