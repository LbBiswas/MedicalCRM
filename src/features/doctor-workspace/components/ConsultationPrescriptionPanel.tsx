import { useState } from 'react';
import { Button, Card } from '../../../components/shared';
import { useCreateConsultationPrescription } from '../hooks/useDoctorConsultation';
import type { CreateConsultationPrescriptionPayload, PrescriptionItemPayload } from '../types';
import { getDoctorWorkspaceErrorMessage } from '../utils';

interface PrescriptionItemForm {
  readonly medicineName: string;
  readonly dosage: string;
  readonly frequency: string;
  readonly duration: string;
  readonly quantity: string;
  readonly instructions: string;
}

interface ConsultationPrescriptionPanelProps {
  readonly medicalRecordId: string;
  readonly patientName: string;
  readonly patientNumber?: string;
  readonly disabled?: boolean;
}

const emptyItem: PrescriptionItemForm = {
  medicineName: '',
  dosage: '',
  frequency: '',
  duration: '',
  quantity: '',
  instructions: '',
};

function toPayloadItem(item: PrescriptionItemForm, index: number): PrescriptionItemPayload {
  const quantity = item.quantity.trim() ? Number(item.quantity) : null;
  return {
    lineNumber: index + 1,
    medicineName: item.medicineName.trim(),
    dosage: item.dosage.trim() || null,
    frequency: item.frequency.trim() || null,
    duration: item.duration.trim() || null,
    quantity,
    instructions: item.instructions.trim() || null,
  };
}

function validateItems(items: readonly PrescriptionItemForm[]): string | null {
  if (items.length < 1) return 'Add at least one medicine.';
  for (const [index, item] of items.entries()) {
    if (!item.medicineName.trim()) return `Medicine name is required for item ${index + 1}.`;
    if (item.quantity.trim() && Number(item.quantity) <= 0) {
      return `Quantity must be positive for item ${index + 1}.`;
    }
  }
  return null;
}

export function ConsultationPrescriptionPanel({
  medicalRecordId,
  patientName,
  patientNumber,
  disabled = false,
}: ConsultationPrescriptionPanelProps) {
  const [items, setItems] = useState<PrescriptionItemForm[]>([{ ...emptyItem }]);
  const [notes, setNotes] = useState('');
  const [status, setStatus] = useState<'ACTIVE' | 'DRAFT'>('ACTIVE');
  const [prescribedAt, setPrescribedAt] = useState('');
  const [clientError, setClientError] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);
  const createMutation = useCreateConsultationPrescription(medicalRecordId, patientNumber);

  const updateItem = (index: number, patch: Partial<PrescriptionItemForm>) => {
    setItems((current) =>
      current.map((item, itemIndex) => (itemIndex === index ? { ...item, ...patch } : item))
    );
  };

  const addItem = () => setItems((current) => [...current, { ...emptyItem }]);

  const removeItem = (index: number) => {
    setItems((current) => current.filter((_, itemIndex) => itemIndex !== index));
  };

  const resetForm = () => {
    setItems([{ ...emptyItem }]);
    setNotes('');
    setStatus('ACTIVE');
    setPrescribedAt('');
  };

  const handleSubmit = () => {
    setClientError(null);
    setSuccessMessage(null);
    const validation = validateItems(items);
    if (validation) {
      setClientError(validation);
      return;
    }
    const payload: CreateConsultationPrescriptionPayload = {
      status,
      notes: notes.trim() || undefined,
      prescribedAt: prescribedAt ? new Date(prescribedAt).toISOString() : undefined,
      items: items.map(toPayloadItem),
    };
    createMutation.mutate(payload, {
      onSuccess: (prescription) => {
        setSuccessMessage(`Prescription ${prescription.prescriptionNumber} created for ${patientName}.`);
        resetForm();
      },
    });
  };

  const errorMessage =
    clientError ??
    (createMutation.error
      ? getDoctorWorkspaceErrorMessage(createMutation.error, 'Prescription could not be created.')
      : null);

  return (
    <Card className="p-5">
      <div className="mb-4 flex flex-wrap items-start justify-between gap-3">
        <div>
          <h2 className="font-semibold text-gray-900">Prescription</h2>
          <p className="text-sm text-gray-500">
            Create a consultation-linked prescription for {patientName}.
          </p>
        </div>
        <span className="rounded-full bg-blue-50 px-3 py-1 text-xs font-medium text-blue-700">
          Doctor Workspace
        </span>
      </div>

      {disabled ? (
        <div className="rounded-md border border-gray-200 bg-gray-50 p-4 text-sm text-gray-600">
          Prescription creation is unavailable for finalized consultations.
        </div>
      ) : (
        <div className="space-y-4">
          {(errorMessage || successMessage) && (
            <div
              className={`rounded-md border p-3 text-sm ${
                errorMessage
                  ? 'border-red-200 bg-red-50 text-red-700'
                  : 'border-green-200 bg-green-50 text-green-700'
              }`}
            >
              {errorMessage ?? successMessage}
            </div>
          )}

          <div className="grid gap-4 md:grid-cols-3">
            <label className="block">
              <span className="text-sm font-medium text-gray-700">Status</span>
              <select
                className="mt-1 w-full rounded-md border border-gray-300 px-3 py-2 text-sm"
                disabled={createMutation.isPending}
                value={status}
                onChange={(event) => setStatus(event.target.value as 'ACTIVE' | 'DRAFT')}
              >
                <option value="ACTIVE">Active</option>
                <option value="DRAFT">Draft</option>
              </select>
            </label>
            <label className="block md:col-span-2">
              <span className="text-sm font-medium text-gray-700">Prescribed At</span>
              <input
                className="mt-1 w-full rounded-md border border-gray-300 px-3 py-2 text-sm"
                disabled={createMutation.isPending}
                type="datetime-local"
                value={prescribedAt}
                onChange={(event) => setPrescribedAt(event.target.value)}
              />
            </label>
          </div>

          <div className="space-y-4">
            {items.map((item, index) => (
              <div key={index} className="rounded-md border border-gray-200 p-4">
                <div className="mb-3 flex items-center justify-between gap-3">
                  <h3 className="text-sm font-semibold text-gray-900">Medicine {index + 1}</h3>
                  {items.length > 1 && (
                    <Button
                      disabled={createMutation.isPending}
                      type="button"
                      variant="outline"
                      onClick={() => removeItem(index)}
                    >
                      Remove
                    </Button>
                  )}
                </div>
                <div className="grid gap-4 md:grid-cols-2">
                  <label className="block">
                    <span className="text-sm font-medium text-gray-700">Medicine Name</span>
                    <input
                      className="mt-1 w-full rounded-md border border-gray-300 px-3 py-2 text-sm"
                      disabled={createMutation.isPending}
                      maxLength={255}
                      value={item.medicineName}
                      onChange={(event) => updateItem(index, { medicineName: event.target.value })}
                    />
                  </label>
                  <label className="block">
                    <span className="text-sm font-medium text-gray-700">Quantity</span>
                    <input
                      className="mt-1 w-full rounded-md border border-gray-300 px-3 py-2 text-sm"
                      disabled={createMutation.isPending}
                      min="0"
                      step="0.01"
                      type="number"
                      value={item.quantity}
                      onChange={(event) => updateItem(index, { quantity: event.target.value })}
                    />
                  </label>
                  <label className="block">
                    <span className="text-sm font-medium text-gray-700">Dosage</span>
                    <input
                      className="mt-1 w-full rounded-md border border-gray-300 px-3 py-2 text-sm"
                      disabled={createMutation.isPending}
                      maxLength={120}
                      value={item.dosage}
                      onChange={(event) => updateItem(index, { dosage: event.target.value })}
                    />
                  </label>
                  <label className="block">
                    <span className="text-sm font-medium text-gray-700">Frequency</span>
                    <input
                      className="mt-1 w-full rounded-md border border-gray-300 px-3 py-2 text-sm"
                      disabled={createMutation.isPending}
                      maxLength={120}
                      value={item.frequency}
                      onChange={(event) => updateItem(index, { frequency: event.target.value })}
                    />
                  </label>
                  <label className="block">
                    <span className="text-sm font-medium text-gray-700">Duration</span>
                    <input
                      className="mt-1 w-full rounded-md border border-gray-300 px-3 py-2 text-sm"
                      disabled={createMutation.isPending}
                      maxLength={120}
                      value={item.duration}
                      onChange={(event) => updateItem(index, { duration: event.target.value })}
                    />
                  </label>
                  <label className="block md:col-span-2">
                    <span className="text-sm font-medium text-gray-700">Instructions</span>
                    <textarea
                      className="mt-1 min-h-20 w-full rounded-md border border-gray-300 px-3 py-2 text-sm"
                      disabled={createMutation.isPending}
                      maxLength={1000}
                      value={item.instructions}
                      onChange={(event) => updateItem(index, { instructions: event.target.value })}
                    />
                  </label>
                </div>
              </div>
            ))}
          </div>

          <label className="block">
            <span className="text-sm font-medium text-gray-700">Prescription Notes</span>
            <textarea
              className="mt-1 min-h-24 w-full rounded-md border border-gray-300 px-3 py-2 text-sm"
              disabled={createMutation.isPending}
              maxLength={2000}
              value={notes}
              onChange={(event) => setNotes(event.target.value)}
            />
          </label>

          <div className="flex flex-wrap justify-between gap-3">
            <Button disabled={createMutation.isPending || items.length >= 50} type="button" variant="outline" onClick={addItem}>
              Add Medicine
            </Button>
            <Button
              disabled={createMutation.isPending}
              loading={createMutation.isPending}
              type="button"
              onClick={handleSubmit}
            >
              Create Prescription
            </Button>
          </div>
        </div>
      )}
    </Card>
  );
}
