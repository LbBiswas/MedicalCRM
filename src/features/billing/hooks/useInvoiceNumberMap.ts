import { useQueries } from '@tanstack/react-query';
import { getInvoice } from '../api';
import { invoiceQueryKeys } from './useInvoices';

export function useInvoiceNumberMap(invoiceIds: readonly string[]) {
  const uniqueInvoiceIds = Array.from(new Set(invoiceIds.filter(Boolean)));
  const queries = useQueries({
    queries: uniqueInvoiceIds.map((id) => ({
      enabled: Boolean(id),
      queryFn: () => getInvoice(id),
      queryKey: invoiceQueryKeys.detail(id),
      retry: 1,
    })),
  });

  return uniqueInvoiceIds.reduce<Record<string, string>>((accumulator, id, index) => {
    const invoice = queries[index]?.data;
    if (invoice) {
      accumulator[id] = invoice.invoiceNumber;
    }
    return accumulator;
  }, {});
}
