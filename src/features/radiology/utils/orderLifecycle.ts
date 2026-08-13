import type { RadiologyOrderStatus } from '../types';

export const nextStatusByCurrentStatus: Record<RadiologyOrderStatus, RadiologyOrderStatus[]> = {
  DRAFT: ['ORDERED', 'CANCELLED'],
  ORDERED: ['SCHEDULED', 'REJECTED', 'CANCELLED'],
  SCHEDULED: ['IN_PROGRESS', 'CANCELLED', 'REPEAT_REQUIRED'],
  IN_PROGRESS: ['COMPLETED', 'CANCELLED', 'REPEAT_REQUIRED'],
  COMPLETED: ['RESULT_PENDING', 'REPEAT_REQUIRED'],
  RESULT_PENDING: ['RESULT_APPROVED', 'REPEAT_REQUIRED'],
  RESULT_APPROVED: [],
  CANCELLED: [],
  REJECTED: [],
  REPEAT_REQUIRED: ['SCHEDULED', 'CANCELLED'],
};

const dedicatedActionStatuses: readonly RadiologyOrderStatus[] = [
  'CANCELLED',
  'RESULT_PENDING',
  'RESULT_APPROVED',
];

export function getRadiologyOrderDetailActionAvailability(
  currentStatus: RadiologyOrderStatus | undefined
) {
  const transitionTargets = currentStatus ? nextStatusByCurrentStatus[currentStatus] : [];
  const nextStatusOptions = transitionTargets.filter(
    (value) => !dedicatedActionStatuses.includes(value)
  );
  return {
    nextStatusOptions,
    canUpdateStatus: nextStatusOptions.length > 0,
    canCancelOrder: transitionTargets.includes('CANCELLED'),
    canEnterResult: currentStatus === 'COMPLETED',
    canApproveResult: currentStatus === 'RESULT_PENDING',
  };
}
