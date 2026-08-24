import { Plus, Trash2 } from 'lucide-react';
import { useMemo, useState } from 'react';
import { Button, Card, EmptyState, ErrorState, Input, Skeleton } from '../../../components/shared';
import { LABORATORY_LIMITS } from '../constants';
import { useLabTests } from '../hooks';
import type { LabTestResponseDto } from '../types';
import { getErrorMessage } from '../utils';
import { LabTestBillingPriceDisplay } from './LabTestBillingPriceDisplay';
import { LabTestCategoryChip } from './LabTestCategoryChip';

interface LabTestSelectionListProps {
  readonly disabled?: boolean;
  readonly error?: string;
  readonly selectedTests: readonly LabTestResponseDto[];
  readonly onAddTest: (test: LabTestResponseDto) => void;
  readonly onRemoveTest: (testId: string) => void;
}

const SEARCH_PAGE_SIZE = 10;

export function LabTestSelectionList({
  disabled = false,
  error,
  onAddTest,
  onRemoveTest,
  selectedTests,
}: LabTestSelectionListProps) {
  const [search, setSearch] = useState('');
  const filters = useMemo(
    () => ({
      search: search.trim() || undefined,
      active: true,
      page: 0,
      size: SEARCH_PAGE_SIZE,
      sortBy: 'name' as const,
      sortDirection: 'asc' as const,
    }),
    [search]
  );
  const labTestsQuery = useLabTests(filters);

  const selectedIds = useMemo(() => new Set(selectedTests.map((test) => test.id)), [selectedTests]);
  const availableTests = labTestsQuery.data?.content ?? [];
  const canAddMore = selectedTests.length < LABORATORY_LIMITS.MAX_TEST_ITEMS;

  const addTest = (labTest: LabTestResponseDto) => {
    if (selectedIds.has(labTest.id) || !canAddMore) return;
    onAddTest(labTest);
  };

  const removeTest = (labTestId: string) => {
    onRemoveTest(labTestId);
  };

  return (
    <div className="space-y-4">
      <div>
        <Input
          label="Search Lab Tests"
          placeholder="Search the approved lab test catalog"
          value={search}
          onChange={(event) => setSearch(event.target.value)}
          disabled={disabled}
          error={error}
        />
      </div>

      <Card padding="none">
        <div className="border-b border-gray-200 px-4 py-3">
          <h3 className="text-sm font-semibold text-gray-900">Catalog Results</h3>
        </div>
        <div className="divide-y divide-gray-100">
          {labTestsQuery.isLoading && <Skeleton height="h-20" />}
          {labTestsQuery.error && (
            <div className="p-4">
              <ErrorState
                title="Lab tests unavailable"
                message={getErrorMessage(labTestsQuery.error, 'Unable to search lab tests')}
                onRetry={() => void labTestsQuery.refetch()}
              />
            </div>
          )}
          {!labTestsQuery.isLoading && !labTestsQuery.error && availableTests.length === 0 && (
            <div className="p-4">
              <EmptyState
                title="No lab tests found"
                description="Try another catalog search term."
              />
            </div>
          )}
          {availableTests.map((labTest) => {
            const alreadySelected = selectedIds.has(labTest.id);
            return (
              <div
                key={labTest.id}
                className="flex flex-wrap items-center justify-between gap-3 px-4 py-3"
              >
                <div className="min-w-0">
                  <p className="font-medium text-gray-900">{labTest.name}</p>
                  <div className="mt-1 flex flex-wrap items-center gap-2 text-sm text-gray-500">
                    <span>{labTest.testCode}</span>
                    <LabTestCategoryChip category={labTest.categoryCode} />
                    <LabTestBillingPriceDisplay testCode={labTest.testCode} />
                  </div>
                </div>
                <Button
                  type="button"
                  size="sm"
                  variant={alreadySelected ? 'secondary' : 'outline'}
                  disabled={disabled || alreadySelected || !canAddMore}
                  leftIcon={<Plus className="h-4 w-4" aria-hidden="true" />}
                  onClick={() => addTest(labTest)}
                >
                  {alreadySelected ? 'Added' : 'Add'}
                </Button>
              </div>
            );
          })}
        </div>
      </Card>

      <Card padding="none">
        <div className="border-b border-gray-200 px-4 py-3">
          <h3 className="text-sm font-semibold text-gray-900">Selected Tests</h3>
        </div>
        {selectedTests.length === 0 ? (
          <div className="p-4">
            <EmptyState
              title="No tests selected"
              description="Select at least one lab test before creating the order."
            />
          </div>
        ) : (
          <ol className="divide-y divide-gray-100" aria-label="Selected lab tests">
            {selectedTests.map((labTest, index) => (
              <li
                key={labTest.id}
                className="flex flex-wrap items-center justify-between gap-3 px-4 py-3"
              >
                <div className="min-w-0">
                  <p className="font-medium text-gray-900">
                    {index + 1}. {labTest.name}
                  </p>
                  <div className="mt-1 flex flex-wrap items-center gap-2 text-sm text-gray-500">
                    <span>{labTest.testCode}</span>
                    <span aria-hidden="true">-</span>
                    <LabTestBillingPriceDisplay testCode={labTest.testCode} />
                  </div>
                </div>
                <Button
                  type="button"
                  size="sm"
                  variant="ghost"
                  disabled={disabled}
                  leftIcon={<Trash2 className="h-4 w-4" aria-hidden="true" />}
                  onClick={() => removeTest(labTest.id)}
                >
                  Remove
                </Button>
              </li>
            ))}
          </ol>
        )}
      </Card>
    </div>
  );
}
