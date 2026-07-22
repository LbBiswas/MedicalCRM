import { Badge } from '../../../components/shared';
import type { LabTestCategory } from '../types';

const categoryLabels: Record<LabTestCategory, string> = {
  BLOOD: 'Blood',
  URINE: 'Urine',
  IMAGING: 'Imaging',
  CARDIAC: 'Cardiac',
  NEUROLOGICAL: 'Neurological',
  OTHER: 'Other',
};

export function LabTestCategoryChip({ category }: { readonly category: LabTestCategory }) {
  return <Badge variant="info">{categoryLabels[category]}</Badge>;
}
