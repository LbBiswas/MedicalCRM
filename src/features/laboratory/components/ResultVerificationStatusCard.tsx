import { Badge, Card, CardBody, CardHeader } from '../../../components/shared';
import type { LabResultResponseDto } from '../types';
import { formatLabDateTime } from '../utils';

interface ResultVerificationStatusCardProps {
  readonly result: LabResultResponseDto;
}

export function ResultVerificationStatusCard({ result }: ResultVerificationStatusCardProps) {
  const verified = Boolean(result.verifiedAt);

  return (
    <Card shadow>
      <CardHeader>
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h2 className="text-lg font-semibold text-gray-900">Verification Status</h2>
          <Badge variant={verified ? 'success' : 'warning'}>
            {verified ? 'Verified' : 'Pending Verification'}
          </Badge>
        </div>
      </CardHeader>
      <CardBody>
        <dl className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
          <div>
            <dt className="text-xs font-medium uppercase tracking-wide text-gray-500">
              Verified By
            </dt>
            <dd className="mt-1 text-sm text-gray-900">{result.verifiedBy ?? '-'}</dd>
          </div>
          <div>
            <dt className="text-xs font-medium uppercase tracking-wide text-gray-500">
              Verified At
            </dt>
            <dd className="mt-1 text-sm text-gray-900">{formatLabDateTime(result.verifiedAt)}</dd>
          </div>
          <div>
            <dt className="text-xs font-medium uppercase tracking-wide text-gray-500">
              Published At
            </dt>
            <dd className="mt-1 text-sm text-gray-900">{formatLabDateTime(result.publishedAt)}</dd>
          </div>
          <div>
            <dt className="text-xs font-medium uppercase tracking-wide text-gray-500">Version</dt>
            <dd className="mt-1 text-sm text-gray-900">{result.version}</dd>
          </div>
        </dl>
        {result.verificationNotes && (
          <div className="mt-4">
            <dt className="text-xs font-medium uppercase tracking-wide text-gray-500">
              Verification Notes
            </dt>
            <dd className="mt-1 whitespace-pre-wrap text-sm text-gray-900">
              {result.verificationNotes}
            </dd>
          </div>
        )}
      </CardBody>
    </Card>
  );
}
