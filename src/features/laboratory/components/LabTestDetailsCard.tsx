import { Card, CardBody, CardHeader } from '../../../components/shared';
import { formatLabDateTime } from '../utils';
import type { LabTestResponseDto } from '../types';
import { LabTestCategoryChip } from './LabTestCategoryChip';
import { LabDepartmentDisplay } from './LabDepartmentDisplay';
import { LabTestBillingPriceDisplay } from './LabTestBillingPriceDisplay';
import { LabTestStatusBadge } from './LabTestStatusBadge';

export function LabTestDetailsCard({ labTest }: { readonly labTest: LabTestResponseDto }) {
  return (
    <Card shadow>
      <CardHeader>
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-lg font-semibold text-gray-900">{labTest.name}</h2>
            <p className="text-sm text-gray-500">{labTest.testCode}</p>
          </div>
          <div className="flex items-center gap-2">
            <LabTestCategoryChip category={labTest.categoryCode} />
            <LabTestStatusBadge active={labTest.active} />
          </div>
        </div>
      </CardHeader>
      <CardBody className="grid gap-4 text-sm text-gray-700 sm:grid-cols-2">
        <div>
          <span className="block font-medium text-gray-900">Billing Price</span>
          <LabTestBillingPriceDisplay testCode={labTest.testCode} />
        </div>
        <div>
          <span className="block font-medium text-gray-900">Duration</span>
          <span>{labTest.durationMinutes ? `${labTest.durationMinutes} minutes` : '-'}</span>
        </div>
        <div>
          <span className="block font-medium text-gray-900">Department</span>
          <LabDepartmentDisplay departmentId={labTest.departmentId} />
        </div>
        <div>
          <span className="block font-medium text-gray-900">Updated</span>
          <span>{formatLabDateTime(labTest.updatedAt)}</span>
        </div>
        <div className="sm:col-span-2">
          <span className="block font-medium text-gray-900">Description</span>
          <span>{labTest.description ?? '-'}</span>
        </div>
        <div className="sm:col-span-2">
          <span className="block font-medium text-gray-900">Preparation</span>
          <span>{labTest.preparation ?? '-'}</span>
        </div>
      </CardBody>
    </Card>
  );
}
