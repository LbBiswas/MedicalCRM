import { Button } from '../../../components/shared';
import type { LabTestResponseDto } from '../types';

interface LabTestActionsProps {
  readonly labTest: LabTestResponseDto;
  readonly canUpdate: boolean;
  readonly mutationLoading?: boolean;
  readonly onEdit: (labTest: LabTestResponseDto) => void;
  readonly onActivate: (labTest: LabTestResponseDto) => void;
  readonly onDeactivate: (labTest: LabTestResponseDto) => void;
  readonly onViewDetails: (labTest: LabTestResponseDto) => void;
}

export function LabTestActions({
  canUpdate,
  labTest,
  mutationLoading = false,
  onActivate,
  onDeactivate,
  onEdit,
  onViewDetails,
}: LabTestActionsProps) {
  return (
    <div className="flex flex-wrap justify-end gap-2">
      <Button
        variant="ghost"
        size="sm"
        onClick={() => onViewDetails(labTest)}
        aria-label={`View ${labTest.name}`}
      >
        View
      </Button>
      {canUpdate && (
        <>
          <Button
            variant="outline"
            size="sm"
            onClick={() => onEdit(labTest)}
            aria-label={`Edit ${labTest.name}`}
          >
            Edit
          </Button>
          {labTest.active ? (
            <Button
              variant="danger"
              size="sm"
              disabled={mutationLoading}
              onClick={() => onDeactivate(labTest)}
              aria-label={`Deactivate ${labTest.name}`}
            >
              Deactivate
            </Button>
          ) : (
            <Button
              variant="secondary"
              size="sm"
              disabled={mutationLoading}
              onClick={() => onActivate(labTest)}
              aria-label={`Activate ${labTest.name}`}
            >
              Activate
            </Button>
          )}
        </>
      )}
    </div>
  );
}
