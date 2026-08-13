import { useQuery } from '@tanstack/react-query';
import { getDepartmentDetail } from '../../../services/api';

interface LabDepartmentDisplayProps {
  readonly departmentId: string | null;
}

export function LabDepartmentDisplay({ departmentId }: LabDepartmentDisplayProps) {
  const query = useQuery({
    queryKey: ['laboratory', 'department-display', departmentId],
    queryFn: () => getDepartmentDetail(departmentId ?? ''),
    enabled: Boolean(departmentId),
    retry: false,
    staleTime: 5 * 60 * 1000,
  });

  if (!departmentId) {
    return <span>-</span>;
  }

  if (query.isLoading) {
    return <span>Loading...</span>;
  }

  return <span>{query.data?.name || 'Department lookup unavailable'}</span>;
}
