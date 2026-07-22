import { Badge } from '../../../components/shared';

export function LabTestStatusBadge({ active }: { readonly active: boolean }) {
  return <Badge variant={active ? 'success' : 'outline'}>{active ? 'Active' : 'Inactive'}</Badge>;
}
