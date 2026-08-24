import { Link, useParams } from 'react-router-dom';
import { Button, Card } from '../../../components/shared';
import { useDoctorClinicalHistory, useDoctorPatient } from '../hooks/useDoctorPatients';
import { formatDate, getDoctorWorkspaceErrorMessage, normalizeStatus } from '../utils';

export default function DoctorPatientDetailPage() {
  const { patientNumber } = useParams();
  const query = useDoctorPatient(patientNumber);
  const historyQuery = useDoctorClinicalHistory(patientNumber);
  const patient = query.data;

  if (query.isLoading) {
    return <div className="text-sm text-gray-500">Loading patient...</div>;
  }

  if (query.isError || !patient) {
    return (
      <Card className="p-6">
        <h1 className="text-lg font-semibold text-gray-900">Patient unavailable</h1>
        <p className="mt-2 text-sm text-gray-600">
          {getDoctorWorkspaceErrorMessage(query.error, 'This patient is not available in your Doctor Workspace.')}
        </p>
        <Button className="mt-4" onClick={() => void query.refetch()}>
          Retry
        </Button>
      </Card>
    );
  }

  return (
    <div className="space-y-6">
      <div>
        <p className="text-sm font-medium text-blue-700">Doctor Patient</p>
        <h1 className="text-2xl font-bold text-gray-900">{patient.fullName}</h1>
        <p className="text-sm text-gray-500">{patient.patientNumber}</p>
      </div>

      <Card className="p-5">
        <h2 className="font-semibold text-gray-900">Authorized Patient Detail</h2>
        <dl className="mt-4 grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          <div>
            <dt className="text-xs font-medium uppercase text-gray-500">Patient Number</dt>
            <dd className="mt-1 text-sm text-gray-900">{patient.patientNumber}</dd>
          </div>
          <div>
            <dt className="text-xs font-medium uppercase text-gray-500">Phone</dt>
            <dd className="mt-1 text-sm text-gray-900">{patient.phone ?? '-'}</dd>
          </div>
          <div>
            <dt className="text-xs font-medium uppercase text-gray-500">Email</dt>
            <dd className="mt-1 text-sm text-gray-900">{patient.email ?? '-'}</dd>
          </div>
          <div>
            <dt className="text-xs font-medium uppercase text-gray-500">Date of Birth</dt>
            <dd className="mt-1 text-sm text-gray-900">{formatDate(patient.dateOfBirth)}</dd>
          </div>
          <div>
            <dt className="text-xs font-medium uppercase text-gray-500">Gender</dt>
            <dd className="mt-1 text-sm text-gray-900">{patient.gender ?? '-'}</dd>
          </div>
          <div>
            <dt className="text-xs font-medium uppercase text-gray-500">Status</dt>
            <dd className="mt-1 text-sm text-gray-900">{normalizeStatus(patient.status)}</dd>
          </div>
        </dl>
      </Card>

      <Card className="p-5">
        <h2 className="font-semibold text-gray-900">Clinical History</h2>
        {historyQuery.isLoading && (
          <p className="mt-2 text-sm text-gray-500">Loading Doctor-scoped clinical history...</p>
        )}
        {historyQuery.isError && (
          <div className="mt-3 rounded-md border border-red-200 bg-red-50 p-3 text-sm text-red-700">
            {getDoctorWorkspaceErrorMessage(historyQuery.error, 'Clinical history could not be loaded.')}
          </div>
        )}
        {historyQuery.data && (
          <div className="mt-4 space-y-6">
            <section>
              <div className="mb-3 flex flex-wrap items-center justify-between gap-3">
                <h3 className="text-sm font-semibold text-gray-900">Medical Records</h3>
                <span className="text-xs text-gray-500">
                  {historyQuery.data.medicalRecords.totalElements} record(s)
                </span>
              </div>
              {historyQuery.data.medicalRecords.content.length === 0 ? (
                <p className="rounded-md border border-gray-200 bg-gray-50 p-3 text-sm text-gray-600">
                  No Doctor-scoped medical records are available for this patient.
                </p>
              ) : (
                <div className="divide-y divide-gray-200 rounded-md border border-gray-200">
                  {historyQuery.data.medicalRecords.content.map((record) => (
                    <div key={record.id} className="p-3">
                      <div className="flex flex-wrap justify-between gap-3">
                        <p className="text-sm font-medium text-gray-900">
                          {record.recordType ? normalizeStatus(record.recordType) : 'Clinical Record'}
                        </p>
                        <span className="rounded-full bg-gray-100 px-2 py-1 text-xs text-gray-700">
                          {normalizeStatus(record.status ?? '-')}
                        </span>
                      </div>
                      <p className="mt-1 text-xs text-gray-500">{formatDate(record.recordDate)}</p>
                      {record.diagnosis && (
                        <p className="mt-2 text-sm text-gray-700">Diagnosis: {record.diagnosis}</p>
                      )}
                    </div>
                  ))}
                </div>
              )}
            </section>

            <section>
              <div className="mb-3 flex flex-wrap items-center justify-between gap-3">
                <h3 className="text-sm font-semibold text-gray-900">Prescriptions</h3>
                <span className="text-xs text-gray-500">
                  {historyQuery.data.prescriptions.totalElements} prescription(s)
                </span>
              </div>
              {historyQuery.data.prescriptions.content.length === 0 ? (
                <p className="rounded-md border border-gray-200 bg-gray-50 p-3 text-sm text-gray-600">
                  No Doctor-scoped prescriptions are available for this patient.
                </p>
              ) : (
                <div className="divide-y divide-gray-200 rounded-md border border-gray-200">
                  {historyQuery.data.prescriptions.content.map((prescription) => (
                    <div key={prescription.prescriptionNumber} className="p-3">
                      <div className="flex flex-wrap justify-between gap-3">
                        <div>
                          <p className="text-sm font-medium text-gray-900">
                            {prescription.prescriptionNumber}
                          </p>
                          <p className="text-xs text-gray-500">
                            {formatDate(prescription.prescribedAt)} · {prescription.items.length} item(s)
                          </p>
                        </div>
                        <span className="rounded-full bg-blue-50 px-2 py-1 text-xs font-medium text-blue-700">
                          {normalizeStatus(prescription.status)}
                        </span>
                      </div>
                      <ul className="mt-3 space-y-2">
                        {prescription.items.map((item) => (
                          <li key={item.lineNumber} className="text-sm text-gray-700">
                            <span className="font-medium">{item.medicineName}</span>
                            {item.dosage ? ` · ${item.dosage}` : ''}
                            {item.frequency ? ` · ${item.frequency}` : ''}
                            {item.duration ? ` · ${item.duration}` : ''}
                            {item.quantity ? ` · Qty ${item.quantity}` : ''}
                          </li>
                        ))}
                      </ul>
                      {prescription.notes && (
                        <p className="mt-2 text-sm text-gray-600">{prescription.notes}</p>
                      )}
                    </div>
                  ))}
                </div>
              )}
            </section>

            <section>
              <div className="mb-3 flex flex-wrap items-center justify-between gap-3">
                <h3 className="text-sm font-semibold text-gray-900">Laboratory</h3>
                <span className="text-xs text-gray-500">
                  {historyQuery.data.laboratory.totalElements} item(s)
                </span>
              </div>
              {historyQuery.data.laboratory.content.length === 0 ? (
                <p className="rounded-md border border-gray-200 bg-gray-50 p-3 text-sm text-gray-600">
                  No authorized laboratory history is available for this patient.
                </p>
              ) : (
                <div className="divide-y divide-gray-200 rounded-md border border-gray-200">
                  {historyQuery.data.laboratory.content.map((result) => (
                    <div key={`${result.orderNumber}-${result.lineNumber}`} className="p-3">
                      <div className="flex flex-wrap justify-between gap-3">
                        <div>
                          <p className="text-sm font-medium text-gray-900">{result.testName}</p>
                          <p className="text-xs text-gray-500">
                            {result.orderNumber} · {result.testCode} · {formatDate(result.orderDate)}
                          </p>
                        </div>
                        <span
                          className={`rounded-full px-2 py-1 text-xs font-medium ${
                            result.abnormalFlag
                              ? 'bg-red-50 text-red-700'
                              : result.resultStatus === 'PUBLISHED'
                                ? 'bg-emerald-50 text-emerald-700'
                                : 'bg-gray-100 text-gray-700'
                          }`}
                        >
                          {result.abnormalFlag ? 'Abnormal' : normalizeStatus(result.resultStatus)}
                        </span>
                      </div>
                      {result.resultText ? (
                        <p className="mt-2 text-sm text-gray-700">{result.resultText}</p>
                      ) : (
                        <p className="mt-2 text-sm text-gray-600">
                          Result is {normalizeStatus(result.itemStatus).toLowerCase()}.
                        </p>
                      )}
                      {(result.referenceRange || result.unit || result.interpretation) && (
                        <p className="mt-2 text-xs text-gray-500">
                          {result.referenceRange ? `Range: ${result.referenceRange}` : ''}
                          {result.unit ? `${result.referenceRange ? ' · ' : ''}Unit: ${result.unit}` : ''}
                          {result.interpretation
                            ? `${result.referenceRange || result.unit ? ' · ' : ''}${result.interpretation}`
                            : ''}
                        </p>
                      )}
                    </div>
                  ))}
                </div>
              )}
            </section>

            <section>
              <div className="mb-3 flex flex-wrap items-center justify-between gap-3">
                <h3 className="text-sm font-semibold text-gray-900">Radiology</h3>
                <span className="text-xs text-gray-500">
                  {historyQuery.data.radiology.totalElements} item(s)
                </span>
              </div>
              {historyQuery.data.radiology.content.length === 0 ? (
                <p className="rounded-md border border-gray-200 bg-gray-50 p-3 text-sm text-gray-600">
                  No authorized radiology history is available for this patient.
                </p>
              ) : (
                <div className="divide-y divide-gray-200 rounded-md border border-gray-200">
                  {historyQuery.data.radiology.content.map((result) => (
                    <div key={`${result.orderNumber}-${result.lineNumber}`} className="p-3">
                      <div className="flex flex-wrap justify-between gap-3">
                        <div>
                          <p className="text-sm font-medium text-gray-900">
                            {result.serviceName ?? result.testName}
                          </p>
                          <p className="text-xs text-gray-500">
                            {result.orderNumber} · {result.serviceNumber ?? result.testCode} ·{' '}
                            {formatDate(result.orderDate)}
                          </p>
                        </div>
                        <span
                          className={`rounded-full px-2 py-1 text-xs font-medium ${
                            result.resultStatus === 'PUBLISHED' || result.resultStatus === 'APPROVED'
                              ? 'bg-purple-50 text-purple-700'
                              : 'bg-gray-100 text-gray-700'
                          }`}
                        >
                          {normalizeStatus(result.resultStatus)}
                        </span>
                      </div>
                      {!result.findings && !result.impression && !result.recommendation && (
                        <p className="mt-2 text-sm text-gray-600">
                          Result is {normalizeStatus(result.itemStatus).toLowerCase()}.
                        </p>
                      )}
                      {result.findings && (
                        <p className="mt-2 text-sm text-gray-700">Findings: {result.findings}</p>
                      )}
                      {result.impression && (
                        <p className="mt-2 text-sm text-gray-700">Impression: {result.impression}</p>
                      )}
                      {result.recommendation && (
                        <p className="mt-2 text-sm text-gray-600">
                          Recommendation: {result.recommendation}
                        </p>
                      )}
                    </div>
                  ))}
                </div>
              )}
            </section>
          </div>
        )}
        <Link
          className="mt-4 inline-flex rounded-md bg-gray-100 px-4 py-2 text-sm font-medium text-gray-600"
          to="/doctor/patients"
        >
          Back to patients
        </Link>
      </Card>
    </div>
  );
}
