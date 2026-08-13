import type { PrescriptionItemDto } from '../../types/api';

interface PrescriptionMedicineTableProps {
  items: PrescriptionItemDto[];
}

const textOrDash = (value: string | number | null): string => {
  if (value === null || value === '') return '-';
  return String(value);
};

export default function PrescriptionMedicineTable({ items }: PrescriptionMedicineTableProps) {
  return (
    <div className="w-full max-w-full overflow-x-auto rounded-lg border border-gray-200 bg-white">
      <table className="min-w-full divide-y divide-gray-200">
        <thead className="bg-gray-50">
          <tr>
            <th className="px-4 py-3 text-left text-xs font-medium uppercase tracking-wider text-gray-500">
              Line
            </th>
            <th className="px-4 py-3 text-left text-xs font-medium uppercase tracking-wider text-gray-500">
              Medicine
            </th>
            <th className="px-4 py-3 text-left text-xs font-medium uppercase tracking-wider text-gray-500">
              Dosage
            </th>
            <th className="px-4 py-3 text-left text-xs font-medium uppercase tracking-wider text-gray-500">
              Frequency
            </th>
            <th className="px-4 py-3 text-left text-xs font-medium uppercase tracking-wider text-gray-500">
              Duration
            </th>
            <th className="px-4 py-3 text-left text-xs font-medium uppercase tracking-wider text-gray-500">
              Quantity
            </th>
            <th className="px-4 py-3 text-left text-xs font-medium uppercase tracking-wider text-gray-500">
              Instructions
            </th>
          </tr>
        </thead>
        <tbody className="divide-y divide-gray-200 bg-white">
          {items.map((item) => (
            <tr key={item.id} className="hover:bg-gray-50">
              <td className="whitespace-nowrap px-4 py-3 text-sm text-gray-600">
                {item.lineNumber}
              </td>
              <td className="whitespace-nowrap px-4 py-3 text-sm font-medium text-gray-900">
                {item.medicineName}
              </td>
              <td className="whitespace-nowrap px-4 py-3 text-sm text-gray-600">
                {textOrDash(item.dosage)}
              </td>
              <td className="whitespace-nowrap px-4 py-3 text-sm text-gray-600">
                {textOrDash(item.frequency)}
              </td>
              <td className="whitespace-nowrap px-4 py-3 text-sm text-gray-600">
                {textOrDash(item.duration)}
              </td>
              <td className="whitespace-nowrap px-4 py-3 text-sm text-gray-600">
                {textOrDash(item.quantity)}
              </td>
              <td className="min-w-64 px-4 py-3 text-sm text-gray-600">
                {textOrDash(item.instructions)}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
