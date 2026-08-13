import { useState } from 'react';
import { Dialog } from '../../../components/shared';
import { normalizeApiError } from '../../../services/apiError';
import { BILLING_SERVICE_VERSION_DEFAULT_SEARCH } from '../constants';
import { useBillingServiceVersions } from '../hooks';
import type { BillingServiceVersionLookupDto, SearchBillingServiceVersionsDto } from '../types';
import { normalizeBillingServiceVersionSearchParams } from '../hooks/useBillingServiceVersions';
import { BillingServicePagination } from './BillingServicePagination';
import { BillingServiceResultsTable } from './BillingServiceResultsTable';
import { BillingServiceSearchForm } from './BillingServiceSearchForm';

interface BillingServiceSearchDialogProps {
  readonly onClose: () => void;
  readonly onSelect: (service: BillingServiceVersionLookupDto) => void;
  readonly open: boolean;
}

export function BillingServiceSearchDialog({
  onClose,
  onSelect,
  open,
}: BillingServiceSearchDialogProps) {
  const [params, setParams] = useState<SearchBillingServiceVersionsDto>(
    normalizeBillingServiceVersionSearchParams(BILLING_SERVICE_VERSION_DEFAULT_SEARCH)
  );
  const query = useBillingServiceVersions(params, open);
  const error = query.isError ? normalizeApiError(query.error).message : undefined;

  const updateParams = (nextParams: Partial<SearchBillingServiceVersionsDto>) => {
    setParams((current) =>
      normalizeBillingServiceVersionSearchParams({ ...current, ...nextParams })
    );
  };

  const selectService = (service: BillingServiceVersionLookupDto) => {
    onSelect(service);
    onClose();
  };

  return (
    <Dialog
      open={open}
      onClose={onClose}
      title="Select Approved Billing Service Version"
      description="Search approved active billing service versions for this charge item."
      className="max-w-5xl"
      data-testid="billing-service-search-dialog"
    >
      <div className="space-y-4">
        <BillingServiceSearchForm
          disabled={query.isFetching}
          onChange={updateParams}
          onReset={() =>
            setParams(
              normalizeBillingServiceVersionSearchParams(BILLING_SERVICE_VERSION_DEFAULT_SEARCH)
            )
          }
          params={params}
        />
        <BillingServiceResultsTable
          error={error}
          loading={query.isLoading || query.isFetching}
          onRetry={() => void query.refetch()}
          onSelect={selectService}
          services={query.data?.content ?? []}
        />
        {query.data && (
          <BillingServicePagination
            disabled={query.isFetching}
            onPageChange={(page) => updateParams({ page })}
            page={query.data}
          />
        )}
      </div>
    </Dialog>
  );
}
