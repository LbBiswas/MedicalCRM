import { ArrowLeft } from 'lucide-react';
import { Link, useParams } from 'react-router-dom';
import {
  Badge,
  Card,
  CardBody,
  CardHeader,
  EmptyState,
  ErrorState,
  Skeleton,
} from '../../../components/shared';
import { useAuth } from '../../../context/useAuth';
import { BILLING_ROUTES, PFA_STATUS } from '../constants';
import { usePatientFinancialAccount } from '../hooks';
import type { PfaStatus } from '../types';
import { formatPfaCurrency, formatPfaDate, getPfaPatientName, getPfaStatusLabel } from '../utils';

function statusVariant(status: PfaStatus) {
  if (status === PFA_STATUS.ACTIVE) return 'success';
  if (status === PFA_STATUS.ON_HOLD) return 'warning';
  return 'outline';
}

function DetailItem({ label, value }: { readonly label: string; readonly value: string }) {
  return (
    <div>
      <dt className="text-xs font-semibold uppercase tracking-wide text-gray-500">{label}</dt>
      <dd className="mt-1 text-sm font-medium text-gray-900">{value}</dd>
    </div>
  );
}

export default function PatientAccountDetailPage() {
  const { id } = useParams();
  const { user } = useAuth();
  const query = usePatientFinancialAccount(id);
  const hospitalName = user?.hospitals?.[0]?.hospitalName ?? 'Current hospital';

  if (!id) {
    return (
      <EmptyState
        title="Patient account not found"
        description="No patient financial account was selected."
      />
    );
  }

  if (query.isLoading) {
    return (
      <section className="space-y-6" aria-labelledby="patient-account-detail-title">
        <Skeleton className="h-8 w-64" />
        <Skeleton className="h-48 w-full" />
      </section>
    );
  }

  if (query.isError) {
    return (
      <ErrorState
        title="Unable to load patient account"
        description={query.error instanceof Error ? query.error.message : 'The request failed.'}
        onRetry={() => void query.refetch()}
      />
    );
  }

  if (!query.data) {
    return (
      <EmptyState
        title="Patient account not found"
        description="The requested patient account was not found."
      />
    );
  }

  const account = query.data;
  const patient = account.patient;

  return (
    <section className="space-y-6" aria-labelledby="patient-account-detail-title">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <p className="text-sm font-medium text-blue-700">Billing / Patient Accounts</p>
          <h2 id="patient-account-detail-title" className="mt-1 text-2xl font-bold text-gray-900">
            {account.pfaNumber}
          </h2>
          <p className="mt-2 text-sm text-gray-600">Hospital: {hospitalName}</p>
        </div>
        <Link
          to={BILLING_ROUTES.PATIENT_ACCOUNTS}
          className="inline-flex items-center justify-center gap-2 rounded-md border border-gray-300 bg-white px-4 py-2 text-sm font-medium text-gray-700 transition-colors hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2"
        >
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          Back to Accounts
        </Link>
      </div>

      <Card padding="none" shadow>
        <CardHeader className="flex flex-wrap items-center justify-between gap-3 px-6 pt-5">
          <h3 className="text-base font-semibold text-gray-900">Account Summary</h3>
          <Badge variant={statusVariant(account.status)}>{getPfaStatusLabel(account.status)}</Badge>
        </CardHeader>
        <CardBody className="px-6 pb-6">
          <dl className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            <DetailItem label="PFA Number" value={account.pfaNumber} />
            <DetailItem label="Patient" value={getPfaPatientName(account)} />
            <DetailItem label="Patient Number / UHID" value={patient?.patientId ?? 'N/A'} />
            <DetailItem label="Phone" value={patient?.phone ?? 'N/A'} />
            <DetailItem label="Current Balance" value={formatPfaCurrency(account.currentBalance)} />
            <DetailItem
              label="Outstanding Amount"
              value={formatPfaCurrency(account.outstandingAmount)}
            />
            <DetailItem label="Advance Balance" value={formatPfaCurrency(account.advanceBalance)} />
            <DetailItem label="Opened At" value={formatPfaDate(account.openedAt)} />
            <DetailItem label="Closed At" value={formatPfaDate(account.closedAt)} />
            <DetailItem label="Created At" value={formatPfaDate(account.createdAt)} />
            <DetailItem label="Updated At" value={formatPfaDate(account.updatedAt)} />
            <DetailItem label="Version" value={String(account.version)} />
          </dl>
        </CardBody>
      </Card>

      <Card padding="none" shadow>
        <CardHeader className="px-6 pt-5">
          <h3 className="text-base font-semibold text-gray-900">Patient Summary</h3>
        </CardHeader>
        <CardBody className="px-6 pb-6">
          <dl className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            <DetailItem label="Name" value={getPfaPatientName(account)} />
            <DetailItem label="Patient Number" value={patient?.patientId ?? 'N/A'} />
            <DetailItem label="Phone" value={patient?.phone ?? 'N/A'} />
          </dl>
        </CardBody>
      </Card>
    </section>
  );
}
