import { Badge } from '../../../components/shared';

interface PatientLabHistoryStatusBadgeProps {
  readonly abnormal: boolean;
}

export function PatientLabHistoryStatusBadge({ abnormal }: PatientLabHistoryStatusBadgeProps) {
  return (
    <Badge variant={abnormal ? 'danger' : 'success'}>{abnormal ? 'Abnormal' : 'Normal'}</Badge>
  );
}
