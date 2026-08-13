import { Badge, Card, CardBody, CardHeader } from '../../../components/shared';
import type { PatientDto } from '../../../types/api';
import { usePatientFinancialAccountByPatient } from '../hooks';
import { getPfaStatusLabel } from '../utils';

interface PatientSummaryCardProps {
  readonly patient: PatientDto;
}

function formatPatientName(patient: PatientDto): string {
  return `${patient.firstName} ${patient.lastName}`.trim() || patient.patientId;
}

function formatGender(patient: PatientDto): string {
  if (typeof patient.genderCode === 'string') return patient.genderCode || patient.gender || 'N/A';
  return patient.genderCode.commonDesc || patient.gender || 'N/A';
}

function formatAge(dateOfBirth: string): string {
  const birthDate = new Date(dateOfBirth);
  if (Number.isNaN(birthDate.getTime())) return 'N/A';

  const today = new Date();
  let age = today.getFullYear() - birthDate.getFullYear();
  const monthDelta = today.getMonth() - birthDate.getMonth();
  if (monthDelta < 0 || (monthDelta === 0 && today.getDate() < birthDate.getDate())) {
    age -= 1;
  }

  return age >= 0 ? `${age} years` : 'N/A';
}

function SummaryItem({ label, value }: { readonly label: string; readonly value: string }) {
  return (
    <div>
      <dt className="text-xs font-medium uppercase tracking-wide text-gray-500">{label}</dt>
      <dd className="mt-1 text-sm font-medium text-gray-900">{value || 'N/A'}</dd>
    </div>
  );
}

export function PatientSummaryCard({ patient }: PatientSummaryCardProps) {
  const pfaQuery = usePatientFinancialAccountByPatient(patient.id);
  const pfaStatus = pfaQuery.data?.status;

  return (
    <Card padding="none" shadow>
      <CardHeader className="flex flex-wrap items-start justify-between gap-3 px-6 pt-5">
        <div>
          <h3 className="text-base font-semibold text-gray-900">Selected Patient</h3>
          <p className="mt-1 text-sm text-gray-500">
            Patient selection is resolved through the approved search workflow.
          </p>
        </div>
        <Badge variant={pfaStatus === 'ACTIVE' ? 'success' : pfaStatus ? 'warning' : 'outline'}>
          {pfaQuery.isLoading
            ? 'Checking PFA'
            : pfaStatus
              ? getPfaStatusLabel(pfaStatus)
              : 'PFA unavailable'}
        </Badge>
      </CardHeader>
      <CardBody className="grid gap-4 px-6 pb-6 sm:grid-cols-2 lg:grid-cols-3">
        <SummaryItem label="Patient Name" value={formatPatientName(patient)} />
        <SummaryItem label="Patient Number / UHID" value={patient.patientId} />
        <SummaryItem label="Gender" value={formatGender(patient)} />
        <SummaryItem label="Age" value={formatAge(patient.dateOfBirth)} />
        <SummaryItem label="Mobile" value={patient.phone} />
        <SummaryItem
          label="PFA Status"
          value={
            pfaQuery.isLoading
              ? 'Checking'
              : pfaStatus
                ? getPfaStatusLabel(pfaStatus)
                : 'Not Available'
          }
        />
      </CardBody>
    </Card>
  );
}
