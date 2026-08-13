import { Card, CardBody, CardHeader } from '../../../components/shared';

interface ResultEntryPatientSummaryCardProps {
  readonly unavailable?: boolean;
}

export function ResultEntryPatientSummaryCard({
  unavailable = true,
}: ResultEntryPatientSummaryCardProps) {
  return (
    <Card shadow>
      <CardHeader>
        <h2 className="text-lg font-semibold text-gray-900">Patient Summary</h2>
      </CardHeader>
      <CardBody>
        <p className="text-sm text-gray-600">
          {unavailable
            ? 'Patient summary is not included in the frozen order item result-entry contract.'
            : 'Patient summary unavailable.'}
        </p>
      </CardBody>
    </Card>
  );
}
