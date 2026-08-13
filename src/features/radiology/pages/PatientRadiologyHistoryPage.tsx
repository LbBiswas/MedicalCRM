import { useQuery } from '@tanstack/react-query';
import { Link, useParams } from 'react-router-dom';
import { radiologyApi } from '../api/radiologyApi';
import { RADIOLOGY_ROUTES } from '../constants';

export default function PatientRadiologyHistoryPage() {
  const { patientId: patientIdentifier = '' } = useParams();
  const { data, isLoading, error } = useQuery({
    queryKey: ['patient-radiology-history', patientIdentifier],
    queryFn: () => radiologyApi.patientHistory(patientIdentifier),
    enabled: Boolean(patientIdentifier),
  });

  return (
    <main className="space-y-6 p-6">
      <header>
        <h1 className="text-2xl font-semibold text-slate-900">Patient Radiology History</h1>
        <p className="text-sm text-slate-600">
          Approved and published radiology results for {patientIdentifier}.
        </p>
      </header>
      <section className="rounded-lg border border-slate-200 bg-white p-6 shadow-sm">
        {isLoading ? <p className="text-slate-600">Loading radiology history...</p> : null}
        {error ? <p className="text-red-600">Unable to load patient radiology history.</p> : null}
        {!isLoading && !error && data?.content.length === 0 ? (
          <p className="text-slate-600">No approved radiology results found.</p>
        ) : null}
        {!isLoading && !error && data?.content.length ? (
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-slate-200 text-sm">
              <thead className="bg-slate-50 text-left text-xs font-semibold uppercase tracking-wide text-slate-500">
                <tr>
                  <th className="px-3 py-2">Order</th>
                  <th className="px-3 py-2">Test</th>
                  <th className="px-3 py-2">Doctor</th>
                  <th className="px-3 py-2">Approved</th>
                  <th className="px-3 py-2">Result</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {data.content.map((result) => (
                  <tr
                    key={`${result.orderNumber}-${result.serviceNumber ?? result.testCode}-${result.approvedAt ?? result.publishedAt ?? 'pending'}`}
                  >
                    <td className="px-3 py-3 font-medium">
                      <Link
                        className="text-blue-700 hover:underline"
                        to={RADIOLOGY_ROUTES.ORDER_DETAILS(result.orderNumber)}
                      >
                        {result.orderNumber}
                      </Link>
                    </td>
                    <td className="px-3 py-3">
                      <div className="font-medium text-slate-900">
                        {result.serviceName ?? result.testName}
                      </div>
                      <div className="text-xs text-slate-500">
                        {result.serviceNumber ?? result.testCode} /{' '}
                        {result.serviceCategory ?? result.category}
                      </div>
                    </td>
                    <td className="px-3 py-3">
                      {result.doctor
                        ? `${result.doctor.doctorCode ?? 'DOC'} - ${result.doctor.firstName} ${result.doctor.lastName}`
                        : 'Not assigned'}
                    </td>
                    <td className="px-3 py-3">
                      {result.approvedAt
                        ? new Date(result.approvedAt).toLocaleString()
                        : 'Not approved'}
                    </td>
                    <td className="px-3 py-3 text-slate-700">
                      {result.impression ||
                        result.findings ||
                        result.resultText ||
                        'No result text'}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : null}
      </section>
    </main>
  );
}
