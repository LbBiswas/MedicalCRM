import { describe, expect, it } from 'vitest';
import { CHARGE_SHEET_STATUS } from '../constants';
import {
  buildCreateChargeSheetPayload,
  buildUpdateChargeSheetPayload,
  createInitialChargeSheetFormState,
  formatChargeSheetCurrency,
  formatChargeSheetSourceModule,
  getChargeSheetItemServiceName,
  getChargeSheetStatusLabel,
  getChargeSheetStatusVariant,
  validateChargeSheetForm,
} from '../utils';

describe('charge sheet presentation utilities', () => {
  it('formats charge sheet values without financial recalculation', () => {
    expect(formatChargeSheetCurrency(1250)).toBe('₹1,250.00');
    expect(formatChargeSheetSourceModule('LABORATORY')).toBe('Laboratory');
    expect(getChargeSheetStatusLabel(CHARGE_SHEET_STATUS.SUBMITTED)).toBe('Submitted');
    expect(getChargeSheetStatusVariant(CHARGE_SHEET_STATUS.CANCELLED)).toBe('danger');
  });

  it('reads service name from the backend service snapshot when present', () => {
    expect(
      getChargeSheetItemServiceName({
        amount: 100,
        chargeNumber: 'CHG1',
        createdAt: '2026-07-25T00:00:00.000Z',
        id: 'item-id',
        invoiceCoverageStatus: 'NOT_INVOICED',
        postingStatus: 'NOT_POSTED',
        quantity: 1,
        serviceSnapshot: { serviceName: 'CBC' },
        serviceVersionId: 'service-version-id',
        sourceReference: null,
        status: 'DRAFT',
        updatedAt: '2026-07-25T00:00:00.000Z',
        version: 1,
      })
    ).toBe('CBC');
  });

  it('validates create charge sheet required fields and duplicate service versions', () => {
    const state = createInitialChargeSheetFormState('MANUAL');

    expect(validateChargeSheetForm(state, 'create')).toEqual({
      items: 'Every item requires a selected billing service.',
      patientId: 'Patient selection is required.',
    });

    const validServiceVersionId = '55555555-5555-4555-8555-555555555555';
    const duplicatedState = {
      ...state,
      patientId: '11111111-1111-4111-8111-111111111111',
      items: [
        { quantity: '1', serviceVersionId: validServiceVersionId, sourceReference: '' },
        { quantity: '2', serviceVersionId: validServiceVersionId, sourceReference: '' },
      ],
    };

    expect(validateChargeSheetForm(duplicatedState, 'create')).toEqual({
      items: 'Duplicate service versions are not allowed.',
    });
  });

  it('maps create and update payloads to the frozen backend DTOs', () => {
    const state = {
      expectedVersion: '3',
      items: [
        {
          quantity: '2',
          serviceVersionId: '55555555-5555-4555-8555-555555555555',
          sourceReference: 'LAB-1',
        },
      ],
      patientId: '11111111-1111-4111-8111-111111111111',
      sourceDepartmentId: '',
      sourceModule: 'MANUAL' as const,
      sourceReference: '',
    };

    expect(buildCreateChargeSheetPayload(state)).toEqual({
      items: [
        {
          quantity: 2,
          serviceVersionId: '55555555-5555-4555-8555-555555555555',
          sourceReference: 'LAB-1',
        },
      ],
      patientId: '11111111-1111-4111-8111-111111111111',
      sourceModule: 'MANUAL',
    });

    expect(buildUpdateChargeSheetPayload(state)).toEqual({
      expectedVersion: 3,
      items: [
        {
          quantity: 2,
          serviceVersionId: '55555555-5555-4555-8555-555555555555',
          sourceReference: 'LAB-1',
        },
      ],
      sourceDepartmentId: null,
      sourceReference: null,
    });
  });
});
