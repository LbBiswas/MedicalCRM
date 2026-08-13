import { Eye } from 'lucide-react';
import { Link } from 'react-router-dom';
import type { PrescriptionListItemDto } from '../../types/api';
import { formatPrescriptionDate } from '../../utils/prescriptionUtils';
import PrescriptionReferenceDisplay from './PrescriptionReferenceDisplay';
import PrescriptionStatusBadge from './PrescriptionStatusBadge';

interface PrescriptionTableProps {
  prescriptions: PrescriptionListItemDto[];
  canRead: boolean;
}

export default function PrescriptionTable({ prescriptions, canRead }: PrescriptionTableProps) {
  return (
    <div className="w-full max-w-full overflow-x-auto">
      <table className="min-w-full divide-y divide-gray-200">
        <thead className="bg-gray-50">
          <tr>
            <th className="px-6 py-3 text-left text-xs font-medium uppercase tracking-wider text-gray-500">
              Prescription
            </th>
            <th className="px-6 py-3 text-left text-xs font-medium uppercase tracking-wider text-gray-500">
              Patient
            </th>
            <th className="px-6 py-3 text-left text-xs font-medium uppercase tracking-wider text-gray-500">
              Doctor
            </th>
            <th className="px-6 py-3 text-left text-xs font-medium uppercase tracking-wider text-gray-500">
              Status
            </th>
            <th className="px-6 py-3 text-left text-xs font-medium uppercase tracking-wider text-gray-500">
              Prescribed
            </th>
            <th className="px-6 py-3 text-left text-xs font-medium uppercase tracking-wider text-gray-500">
              Items
            </th>
            {canRead && (
              <th className="px-6 py-3 text-right text-xs font-medium uppercase tracking-wider text-gray-500">
                Actions
              </th>
            )}
          </tr>
        </thead>
        <tbody className="divide-y divide-gray-200 bg-white">
          {prescriptions.map((prescription) => (
            <tr key={prescription.id} className="transition-colors hover:bg-gray-50">
              <td className="px-6 py-4 whitespace-nowrap">
                <div className="text-sm font-medium text-gray-900">
                  {prescription.prescriptionNumber}
                </div>
                <div className="text-xs text-gray-500">Version {prescription.version}</div>
              </td>
              <td className="px-6 py-4 whitespace-nowrap">
                <PrescriptionReferenceDisplay id={prescription.patientId} kind="patient" />
              </td>
              <td className="px-6 py-4 whitespace-nowrap">
                <PrescriptionReferenceDisplay id={prescription.doctorId} kind="doctor" />
              </td>
              <td className="px-6 py-4 whitespace-nowrap">
                <PrescriptionStatusBadge status={prescription.status} />
              </td>
              <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-600">
                {formatPrescriptionDate(prescription.prescribedAt)}
              </td>
              <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-600">
                {prescription.items.length}
              </td>
              {canRead && (
                <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                  <Link
                    to={`/prescriptions/${prescription.id}`}
                    className="inline-flex items-center rounded p-1 text-blue-600 transition-colors hover:text-blue-900"
                    title="View prescription details"
                    aria-label={`View prescription ${prescription.prescriptionNumber}`}
                  >
                    <Eye className="h-4 w-4" />
                  </Link>
                </td>
              )}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
