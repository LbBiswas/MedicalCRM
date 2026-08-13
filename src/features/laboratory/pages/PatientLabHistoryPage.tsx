import { useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { Card, ErrorState } from '../../../components/shared';
import { useAuth } from '../../../context/useAuth';
import { hasPermission } from '../../../utils/permissions';
import { LABORATORY_LIMITS, LABORATORY_ROUTES } from '../constants';
import {
  PatientLabHistoryFilters,
  PatientLabHistoryHeader,
  PatientLabHistoryPagination,
  PatientLabHistoryTable,
} from '../components';
import { usePatientLabHistory } from '../hooks';
import { LABORATORY_PERMISSIONS } from '../permissions';
import type { PatientLabHistoryQueryDto } from '../types';
import { getErrorMessage } from '../utils';

const initialFilters: PatientLabHistoryQueryDto = {
  page: 0,
  size: LABORATORY_LIMITS.DEFAULT_PAGE_SIZE,
  sortBy: 'verifiedAt',
  sortDirection: 'desc',
};

export default function PatientLabHistoryPage() {
  const navigate = useNavigate();
  const { patientId } = useParams();
  const { user } = useAuth();
  const [filters, setFilters] = useState<PatientLabHistoryQueryDto>(initialFilters);

  const canReadHistory = hasPermission(user, LABORATORY_PERMISSIONS.LAB_RESULTS_READ);
  const historyQuery = usePatientLabHistory(
    patientId ?? '',
    filters,
    Boolean(patientId) && canReadHistory
  );
  const history = historyQuery.data?.content ?? [];
  const totalPages = historyQuery.data?.totalPages ?? 0;

  if (!patientId) {
    return (
      <ErrorState
        title="Patient not found"
        message="The requested patient laboratory history route is invalid."
        onRetry={() => navigate('/patients')}
      />
    );
  }

  if (!canReadHistory) {
    return (
      <ErrorState
        title="Access denied"
        message="You do not have permission to view patient laboratory history."
        onRetry={() => navigate('/patients')}
      />
    );
  }

  return (
    <div className="space-y-6">
      <PatientLabHistoryHeader patientId={patientId} onBack={() => navigate('/patients')} />

      <PatientLabHistoryFilters
        filters={filters}
        loading={historyQuery.isFetching}
        onApply={setFilters}
        onReset={() => setFilters(initialFilters)}
      />

      <Card padding="none">
        <PatientLabHistoryTable
          history={history}
          loading={historyQuery.isLoading}
          error={
            historyQuery.error
              ? getErrorMessage(historyQuery.error, 'Unable to load patient laboratory history')
              : undefined
          }
          onRetry={() => void historyQuery.refetch()}
          onViewResult={(record) => navigate(LABORATORY_ROUTES.LAB_RESULT_VERIFY(record.resultId))}
        />
      </Card>

      <PatientLabHistoryPagination
        currentPage={filters.page + 1}
        totalPages={totalPages}
        pageSize={filters.size}
        disabled={historyQuery.isFetching}
        onPageChange={(page) => setFilters((current) => ({ ...current, page: page - 1 }))}
        onPageSizeChange={(size) => setFilters((current) => ({ ...current, page: 0, size }))}
      />
    </div>
  );
}
