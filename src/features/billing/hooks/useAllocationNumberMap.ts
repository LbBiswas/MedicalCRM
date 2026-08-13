import { useQueries } from '@tanstack/react-query';
import { useQuery } from '@tanstack/react-query';
import { searchAllocations } from '../api';

export const allocationLookupQueryKeys = {
  byPayment: (paymentId: string) => ['billing', 'allocations', 'byPayment', paymentId] as const,
};

export function useAllocationNumberMap(paymentIds: readonly string[]) {
  const uniquePaymentIds = Array.from(new Set(paymentIds.filter(Boolean)));
  const queries = useQueries({
    queries: uniquePaymentIds.map((paymentId) => ({
      enabled: Boolean(paymentId),
      queryFn: () =>
        searchAllocations({
          page: 0,
          paymentId,
          size: 5,
          sortBy: 'allocationDate',
          sortDirection: 'desc',
        }),
      queryKey: allocationLookupQueryKeys.byPayment(paymentId),
      retry: 1,
    })),
  });

  return uniquePaymentIds.reduce<Record<string, string>>((accumulator, paymentId, index) => {
    const allocation = queries[index]?.data?.content[0];
    if (allocation) {
      accumulator[paymentId] = allocation.allocationNumber;
    }
    return accumulator;
  }, {});
}

export function useLatestAllocationForPayment(paymentId: string | undefined) {
  return useQuery({
    enabled: Boolean(paymentId),
    queryFn: () =>
      searchAllocations({
        page: 0,
        paymentId: paymentId ?? '',
        size: 5,
        sortBy: 'allocationDate',
        sortDirection: 'desc',
      }),
    queryKey: allocationLookupQueryKeys.byPayment(paymentId ?? ''),
    retry: 1,
  });
}
