import { Card, CardBody, CardHeader } from '../../../components/shared';
import type { LabResultResponseDto } from '../types';
import { formatLabDateTime } from '../utils';

interface ResultVerificationResultCardProps {
  readonly result: LabResultResponseDto;
}

const Definition = ({
  label,
  value,
}: {
  readonly label: string;
  readonly value: React.ReactNode;
}) => (
  <div>
    <dt className="text-xs font-medium uppercase tracking-wide text-gray-500">{label}</dt>
    <dd className="mt-1 break-words text-sm text-gray-900">{value || '-'}</dd>
  </div>
);

const formatJson = (value: Record<string, unknown> | null) => {
  if (!value) return '-';
  return JSON.stringify(value, null, 2);
};

export function ResultVerificationResultCard({ result }: ResultVerificationResultCardProps) {
  return (
    <Card shadow>
      <CardHeader>
        <h2 className="text-lg font-semibold text-gray-900">Submitted Result</h2>
      </CardHeader>
      <CardBody>
        <dl className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
          <Definition label="Result Text" value={result.resultText} />
          <Definition label="Abnormal Flag" value={result.abnormalFlag ? 'Yes' : 'No'} />
          <Definition label="Reference Range" value={result.referenceRange} />
          <Definition label="Unit" value={result.unit} />
          <Definition label="Interpretation" value={result.interpretation} />
          <Definition label="Entered By" value={result.enteredBy} />
          <Definition label="Verified By" value={result.verifiedBy} />
          <Definition label="Verified At" value={formatLabDateTime(result.verifiedAt)} />
          <Definition label="Published At" value={formatLabDateTime(result.publishedAt)} />
          <Definition label="Created At" value={formatLabDateTime(result.createdAt)} />
          <Definition label="Updated At" value={formatLabDateTime(result.updatedAt)} />
          <Definition label="Version" value={result.version} />
        </dl>
        <div className="mt-5">
          <dt className="text-xs font-medium uppercase tracking-wide text-gray-500">
            Structured Result JSON
          </dt>
          <dd className="mt-2 max-h-80 overflow-auto rounded-md border border-gray-200 bg-gray-50 p-3">
            <pre className="whitespace-pre-wrap break-words text-sm text-gray-900">
              {formatJson(result.resultJson)}
            </pre>
          </dd>
        </div>
      </CardBody>
    </Card>
  );
}
