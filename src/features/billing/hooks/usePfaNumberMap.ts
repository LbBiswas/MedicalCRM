import { useQueries } from '@tanstack/react-query';
import { getPatientFinancialAccount } from '../api';
import { patientFinancialAccountQueryKeys } from './usePatientFinancialAccounts';

export function usePfaNumberMap(pfaIds: readonly string[]) {
  const uniquePfaIds = Array.from(new Set(pfaIds.filter(Boolean)));
  const queries = useQueries({
    queries: uniquePfaIds.map((id) => ({
      enabled: Boolean(id),
      queryFn: () => getPatientFinancialAccount(id),
      queryKey: patientFinancialAccountQueryKeys.detail(id),
      retry: 1,
    })),
  });

  return uniquePfaIds.reduce<Record<string, string>>((accumulator, id, index) => {
    const account = queries[index]?.data;
    if (account) {
      accumulator[id] = account.pfaNumber;
    }
    return accumulator;
  }, {});
}
