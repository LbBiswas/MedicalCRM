import { Trash2 } from 'lucide-react';
import type { FieldErrors, UseFormRegister } from 'react-hook-form';

export interface PrescriptionFormValues {
  patientId: string;
  doctorId: string;
  status: 'DRAFT' | 'ACTIVE';
  prescribedAt: string;
  notes: string;
  items: Array<{
    lineNumber: number;
    medicineName: string;
    dosage: string;
    frequency: string;
    duration: string;
    quantity: string;
    instructions: string;
  }>;
}

interface MedicineRowProps {
  index: number;
  canRemove: boolean;
  register: UseFormRegister<PrescriptionFormValues>;
  errors: FieldErrors<PrescriptionFormValues>;
  onRemove: () => void;
}

export default function MedicineRow({
  index,
  canRemove,
  register,
  errors,
  onRemove,
}: MedicineRowProps) {
  const itemErrors = errors.items?.[index];
  const lineNumber = index + 1;

  return (
    <div className="rounded-lg border border-gray-200 bg-white p-4">
      <div className="mb-4 flex items-center justify-between">
        <div>
          <span className="text-sm font-semibold text-gray-900">Medicine {lineNumber}</span>
          <input
            type="hidden"
            value={lineNumber}
            {...register(`items.${index}.lineNumber`, { valueAsNumber: true })}
          />
        </div>
        <button
          type="button"
          onClick={onRemove}
          disabled={!canRemove}
          className="inline-flex items-center gap-2 rounded-lg px-3 py-2 text-sm font-medium text-red-600 transition-colors hover:bg-red-50 disabled:cursor-not-allowed disabled:opacity-50"
          aria-label={`Remove medicine ${lineNumber}`}
        >
          <Trash2 className="h-4 w-4" />
          Remove
        </button>
      </div>

      <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-4">
        <label className="xl:col-span-2">
          <span className="mb-1 block text-sm font-medium text-gray-700">
            Medicine Name <span className="text-red-500">*</span>
          </span>
          <input
            type="text"
            {...register(`items.${index}.medicineName`, {
              required: 'Medicine name is required',
              maxLength: { value: 200, message: 'Medicine name is too long' },
            })}
            className="w-full rounded-lg border border-gray-300 px-3 py-2 focus:border-transparent focus:ring-2 focus:ring-blue-500"
            placeholder="Enter medicine name"
          />
          {itemErrors?.medicineName && (
            <p className="mt-1 text-sm text-red-600">{itemErrors.medicineName.message}</p>
          )}
        </label>

        <label>
          <span className="mb-1 block text-sm font-medium text-gray-700">Dosage</span>
          <input
            type="text"
            {...register(`items.${index}.dosage`, {
              maxLength: { value: 80, message: 'Dosage is too long' },
            })}
            className="w-full rounded-lg border border-gray-300 px-3 py-2 focus:border-transparent focus:ring-2 focus:ring-blue-500"
            placeholder="500 mg"
          />
          {itemErrors?.dosage && (
            <p className="mt-1 text-sm text-red-600">{itemErrors.dosage.message}</p>
          )}
        </label>

        <label>
          <span className="mb-1 block text-sm font-medium text-gray-700">Quantity</span>
          <input
            type="number"
            step="0.01"
            min="0.01"
            {...register(`items.${index}.quantity`, {
              validate: (value) => {
                if (!value) return true;
                const parsed = Number(value);
                return parsed > 0 || 'Quantity must be positive';
              },
            })}
            className="w-full rounded-lg border border-gray-300 px-3 py-2 focus:border-transparent focus:ring-2 focus:ring-blue-500"
            placeholder="10"
          />
          {itemErrors?.quantity && (
            <p className="mt-1 text-sm text-red-600">{itemErrors.quantity.message}</p>
          )}
        </label>

        <label>
          <span className="mb-1 block text-sm font-medium text-gray-700">Frequency</span>
          <input
            type="text"
            {...register(`items.${index}.frequency`, {
              maxLength: { value: 80, message: 'Frequency is too long' },
            })}
            className="w-full rounded-lg border border-gray-300 px-3 py-2 focus:border-transparent focus:ring-2 focus:ring-blue-500"
            placeholder="Twice daily"
          />
          {itemErrors?.frequency && (
            <p className="mt-1 text-sm text-red-600">{itemErrors.frequency.message}</p>
          )}
        </label>

        <label>
          <span className="mb-1 block text-sm font-medium text-gray-700">Duration</span>
          <input
            type="text"
            {...register(`items.${index}.duration`, {
              maxLength: { value: 80, message: 'Duration is too long' },
            })}
            className="w-full rounded-lg border border-gray-300 px-3 py-2 focus:border-transparent focus:ring-2 focus:ring-blue-500"
            placeholder="5 days"
          />
          {itemErrors?.duration && (
            <p className="mt-1 text-sm text-red-600">{itemErrors.duration.message}</p>
          )}
        </label>

        <label className="md:col-span-2 xl:col-span-4">
          <span className="mb-1 block text-sm font-medium text-gray-700">Instructions</span>
          <textarea
            {...register(`items.${index}.instructions`, {
              maxLength: { value: 500, message: 'Instructions are too long' },
            })}
            rows={2}
            className="w-full rounded-lg border border-gray-300 px-3 py-2 focus:border-transparent focus:ring-2 focus:ring-blue-500"
            placeholder="Additional instructions"
          />
          {itemErrors?.instructions && (
            <p className="mt-1 text-sm text-red-600">{itemErrors.instructions.message}</p>
          )}
        </label>
      </div>
    </div>
  );
}
