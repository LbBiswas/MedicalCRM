import type { LabTestResponseDto, LabTestViewModel } from '../types';
import { formatCurrency } from '../utils';

export const mapLabTestToViewModel = (labTest: LabTestResponseDto): LabTestViewModel => ({
  ...labTest,
  displayName: `${labTest.testCode} - ${labTest.name}`,
  categoryLabel: labTest.categoryCode,
  priceLabel: formatCurrency(labTest.price),
  activeLabel: labTest.active ? 'Active' : 'Inactive',
});
