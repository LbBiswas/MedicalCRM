import { FileText } from 'lucide-react';

export default function PrescriptionRoutePlaceholder() {
  return (
    <div className="p-6">
      <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-8 text-center">
        <FileText className="w-12 h-12 text-gray-400 mx-auto mb-4" />
        <h1 className="text-xl font-semibold text-gray-900">Prescriptions</h1>
        <p className="text-sm text-gray-500 mt-2">
          Prescription screens will be implemented in the next sprint.
        </p>
      </div>
    </div>
  );
}
