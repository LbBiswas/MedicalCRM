import { Button } from '../../../components/shared';

interface PatientLabHistoryHeaderProps {
  readonly patientId: string;
  readonly onBack: () => void;
}

export function PatientLabHistoryHeader({ onBack, patientId }: PatientLabHistoryHeaderProps) {
  return (
    <div className="flex flex-wrap items-center justify-between gap-3">
      <div>
        <h1 className="text-2xl font-bold text-gray-900">Patient Laboratory History</h1>
        <p className="text-sm text-gray-500">
          Verified and published laboratory results for patient {patientId}.
        </p>
      </div>
      <Button type="button" variant="secondary" onClick={onBack}>
        Back
      </Button>
    </div>
  );
}
