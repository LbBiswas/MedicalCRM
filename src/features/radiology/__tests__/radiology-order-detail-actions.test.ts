import { describe, expect, it } from 'vitest';
import { getRadiologyOrderDetailActionAvailability } from '../utils/orderLifecycle';

describe('RadiologyOrderDetailPage lifecycle action availability', () => {
  it('hides invalid lifecycle actions after result approval', () => {
    expect(getRadiologyOrderDetailActionAvailability('RESULT_APPROVED')).toEqual({
      nextStatusOptions: [],
      canUpdateStatus: false,
      canCancelOrder: false,
      canEnterResult: false,
      canApproveResult: false,
    });
  });

  it.each([
    ['ORDERED', ['SCHEDULED', 'REJECTED']],
    ['SCHEDULED', ['IN_PROGRESS', 'REPEAT_REQUIRED']],
    ['IN_PROGRESS', ['COMPLETED', 'REPEAT_REQUIRED']],
  ] as const)(
    'keeps existing status and cancel actions available for %s',
    (status, nextStatusOptions) => {
      expect(getRadiologyOrderDetailActionAvailability(status)).toMatchObject({
        nextStatusOptions,
        canUpdateStatus: true,
        canCancelOrder: true,
        canEnterResult: false,
        canApproveResult: false,
      });
    }
  );

  it('keeps result entry available when order is completed', () => {
    expect(getRadiologyOrderDetailActionAvailability('COMPLETED')).toMatchObject({
      nextStatusOptions: ['REPEAT_REQUIRED'],
      canUpdateStatus: true,
      canCancelOrder: false,
      canEnterResult: true,
      canApproveResult: false,
    });
  });

  it('keeps approval available when result is pending', () => {
    expect(getRadiologyOrderDetailActionAvailability('RESULT_PENDING')).toMatchObject({
      nextStatusOptions: ['REPEAT_REQUIRED'],
      canUpdateStatus: true,
      canCancelOrder: false,
      canEnterResult: false,
      canApproveResult: true,
    });
  });
});
