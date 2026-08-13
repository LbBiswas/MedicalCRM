import type { PatientLabHistoryResponseDto } from '../types';
import { formatResultSummary } from '../utils';

interface PatientLabHistoryResultSummaryProps {
  readonly history: PatientLabHistoryResponseDto;
}

export function PatientLabHistoryResultSummary({ history }: PatientLabHistoryResultSummaryProps) {
  return (
    <div className="max-w-sm space-y-1">
      <p className="line-clamp-2 text-sm text-gray-900">
        {formatResultSummary(history.resultText, history.resultJson)}
      </p>
      <p className="text-xs text-gray-500">
        {[history.unit, history.referenceRange].filter(Boolean).join(' | ') ||
          'No unit or reference range'}
      </p>
      {history.interpretation && (
        <p className="line-clamp-1 text-xs text-gray-500">{history.interpretation}</p>
      )}
    </div>
  );
}
