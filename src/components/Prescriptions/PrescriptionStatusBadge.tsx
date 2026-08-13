import type { PrescriptionStatus } from '../../types/api';
import {
  getPrescriptionStatusColor,
  getPrescriptionStatusLabel,
} from '../../utils/prescriptionUtils';

interface PrescriptionStatusBadgeProps {
  status: PrescriptionStatus;
}

export default function PrescriptionStatusBadge({ status }: PrescriptionStatusBadgeProps) {
  return (
    <span
      className={`inline-flex items-center rounded-full px-2 py-1 text-xs font-semibold ${getPrescriptionStatusColor(status)}`}
    >
      {getPrescriptionStatusLabel(status)}
    </span>
  );
}
