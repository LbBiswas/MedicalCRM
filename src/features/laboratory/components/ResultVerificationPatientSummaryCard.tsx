import { Card, CardBody, CardHeader } from '../../../components/shared';
import type { LabOrderResponseDto } from '../types';

interface ResultVerificationPatientSummaryCardProps {
  readonly labOrder?: LabOrderResponseDto;
}

const patientName = (labOrder?: LabOrderResponseDto) => {
  if (!labOrder?.patient) return '-';
  return `${labOrder.patient.firstName} ${labOrder.patient.lastName}`.trim();
};

export function ResultVerificationPatientSummaryCard({
  labOrder,
}: ResultVerificationPatientSummaryCardProps) {
  return (
    <Card shadow>
      <CardHeader>
        <h2 className="text-lg font-semibold text-gray-900">Patient Summary</h2>
      </CardHeader>
      <CardBody>
        <dl className="grid gap-4 md:grid-cols-2">
          <div>
            <dt className="text-xs font-medium uppercase tracking-wide text-gray-500">Patient</dt>
            <dd className="mt-1 text-sm text-gray-900">{patientName(labOrder)}</dd>
          </div>
          <div>
            <dt className="text-xs font-medium uppercase tracking-wide text-gray-500">
              Patient ID
            </dt>
            <dd className="mt-1 text-sm text-gray-900">
              {labOrder?.patient?.patientId ?? labOrder?.patientId ?? '-'}
            </dd>
          </div>
        </dl>
      </CardBody>
    </Card>
  );
}
