import { useEffect, useRef, useState } from 'react';
import { useFieldArray, useForm } from 'react-hook-form';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { Plus, Save, Send } from 'lucide-react';
import { toast } from 'react-toastify';
import DoctorSelector from '../Common/DoctorSelector';
import PatientSelector from '../Common/PatientSelector';
import { createPrescription } from '../../services/api';
import { queryKeys } from '../../services/queryKeys';
import type {
  CreatePrescriptionPayload,
  DoctorDto,
  PatientDto,
  PrescriptionStatus,
} from '../../types/api';
import { PRESCRIPTION_STATUS } from '../../constants/prescriptions';
import ErrorState from './ErrorState';
import MedicineRow, { type PrescriptionFormValues } from './MedicineRow';

interface PrescriptionFormProps {
  hospitalId: string;
  onCreated: (prescriptionId: string) => void;
  onCancel: () => void;
}

type SubmitAction = Extract<PrescriptionStatus, 'DRAFT' | 'ACTIVE'>;

const emptyMedicine = () => ({
  lineNumber: 1,
  medicineName: '',
  dosage: '',
  frequency: '',
  duration: '',
  quantity: '',
  instructions: '',
});

const toOptionalText = (value: string): string | undefined => {
  const trimmed = value.trim();
  return trimmed || undefined;
};

const toIsoDateTime = (value: string): string | undefined => {
  if (!value) return undefined;
  const parsed = new Date(value);
  return Number.isNaN(parsed.getTime()) ? undefined : parsed.toISOString();
};

const mutationErrorMessage = (error: unknown): string => {
  if (error && typeof error === 'object' && 'response' in error) {
    const response = (error as { response?: { data?: { message?: string } } }).response;
    if (response?.data?.message) return response.data.message;
  }
  if (error instanceof Error) return error.message;
  return 'Failed to create prescription';
};

export default function PrescriptionForm({
  hospitalId,
  onCreated,
  onCancel,
}: PrescriptionFormProps) {
  const queryClient = useQueryClient();
  const [selectedPatient, setSelectedPatient] = useState<PatientDto | null>(null);
  const [selectedDoctor, setSelectedDoctor] = useState<DoctorDto | null>(null);
  const [formError, setFormError] = useState<string | null>(null);
  const [submitAction, setSubmitAction] = useState<SubmitAction>(PRESCRIPTION_STATUS.DRAFT);
  const submitActionRef = useRef<SubmitAction>(PRESCRIPTION_STATUS.DRAFT);

  const {
    register,
    control,
    handleSubmit,
    setValue,
    setError,
    clearErrors,
    formState: { errors },
  } = useForm<PrescriptionFormValues>({
    mode: 'onBlur',
    shouldFocusError: true,
    defaultValues: {
      patientId: '',
      doctorId: '',
      status: PRESCRIPTION_STATUS.DRAFT,
      prescribedAt: '',
      notes: '',
      items: [emptyMedicine()],
    },
  });

  const { fields, append, remove } = useFieldArray({
    control,
    name: 'items',
  });

  const createMutation = useMutation({
    mutationFn: createPrescription,
    onSuccess: (prescription) => {
      toast.success('Prescription created successfully');
      void queryClient.invalidateQueries({ queryKey: queryKeys.prescriptions.lists() });
      onCreated(prescription.id);
    },
    onError: (error: unknown) => {
      setFormError(mutationErrorMessage(error));
    },
  });

  const isSubmitting = createMutation.isPending;
  const canSubmit = Boolean(hospitalId) && !isSubmitting;

  useEffect(() => {
    setValue('patientId', selectedPatient?.id ?? '', { shouldValidate: true });
    if (selectedPatient) clearErrors('patientId');
  }, [clearErrors, selectedPatient, setValue]);

  useEffect(() => {
    setValue('doctorId', selectedDoctor?.id ?? '', { shouldValidate: true });
    if (selectedDoctor) clearErrors('doctorId');
  }, [clearErrors, selectedDoctor, setValue]);

  useEffect(() => {
    fields.forEach((_, index) => {
      setValue(`items.${index}.lineNumber`, index + 1, { shouldValidate: false });
    });
  }, [fields, setValue]);

  const addMedicine = () => {
    append({ ...emptyMedicine(), lineNumber: fields.length + 1 });
  };

  const removeMedicine = (index: number) => {
    if (fields.length <= 1) return;
    remove(index);
  };

  const setAction = (action: SubmitAction) => {
    submitActionRef.current = action;
    setSubmitAction(action);
  };

  const submit = (values: PrescriptionFormValues) => {
    setFormError(null);

    if (!selectedPatient) {
      setError(
        'patientId',
        { type: 'required', message: 'Patient is required' },
        { shouldFocus: true }
      );
      return;
    }

    if (!selectedDoctor) {
      setError(
        'doctorId',
        { type: 'required', message: 'Doctor is required' },
        { shouldFocus: true }
      );
      return;
    }

    const payload: CreatePrescriptionPayload = {
      patientId: selectedPatient.id,
      doctorId: selectedDoctor.id,
      status: submitActionRef.current,
      notes: toOptionalText(values.notes),
      prescribedAt: toIsoDateTime(values.prescribedAt),
      items: values.items.map((item, index) => ({
        lineNumber: index + 1,
        medicineId: null,
        medicineName: item.medicineName.trim(),
        dosage: toOptionalText(item.dosage) ?? null,
        frequency: toOptionalText(item.frequency) ?? null,
        duration: toOptionalText(item.duration) ?? null,
        quantity: item.quantity ? Number(item.quantity) : null,
        instructions: toOptionalText(item.instructions) ?? null,
      })),
    };

    createMutation.mutate(payload);
  };

  return (
    <form onSubmit={handleSubmit(submit)} className="space-y-6">
      {!hospitalId && (
        <ErrorState
          title="Hospital context unavailable"
          message="Select an active hospital before creating a prescription."
        />
      )}

      {formError && (
        <ErrorState
          title="Prescription could not be created"
          message={formError}
          onRetry={() => setFormError(null)}
        />
      )}

      <section className="rounded-lg border border-gray-200 bg-white p-4 shadow-sm">
        <div className="mb-4">
          <h2 className="text-lg font-semibold text-gray-900">Patient and Doctor</h2>
          <p className="text-sm text-gray-500">Select the patient and prescribing doctor.</p>
        </div>
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
          <div>
            <PatientSelector
              value={selectedPatient}
              onSelect={setSelectedPatient}
              hospitalId={hospitalId}
              disabled={!hospitalId || isSubmitting}
              required
            />
            <input type="hidden" {...register('patientId', { required: 'Patient is required' })} />
            {errors.patientId && (
              <p className="mt-1 text-sm text-red-600">{errors.patientId.message}</p>
            )}
          </div>

          <div>
            <DoctorSelector
              value={selectedDoctor}
              onSelect={setSelectedDoctor}
              hospitalId={hospitalId}
              disabled={!hospitalId || isSubmitting}
              required
            />
            <input type="hidden" {...register('doctorId', { required: 'Doctor is required' })} />
            {errors.doctorId && (
              <p className="mt-1 text-sm text-red-600">{errors.doctorId.message}</p>
            )}
          </div>
        </div>
      </section>

      <section className="rounded-lg border border-gray-200 bg-white p-4 shadow-sm">
        <div className="mb-4 grid grid-cols-1 gap-4 md:grid-cols-2">
          <label>
            <span className="mb-1 block text-sm font-medium text-gray-700">Prescribed At</span>
            <input
              type="datetime-local"
              {...register('prescribedAt')}
              disabled={isSubmitting}
              className="w-full rounded-lg border border-gray-300 px-3 py-2 focus:border-transparent focus:ring-2 focus:ring-blue-500 disabled:cursor-not-allowed disabled:bg-gray-100"
            />
          </label>

          <label>
            <span className="mb-1 block text-sm font-medium text-gray-700">Status</span>
            <select
              {...register('status', { required: 'Status is required' })}
              value={submitAction}
              disabled
              className="w-full rounded-lg border border-gray-300 bg-gray-100 px-3 py-2 text-gray-600"
            >
              <option value={PRESCRIPTION_STATUS.DRAFT}>Draft</option>
              <option value={PRESCRIPTION_STATUS.ACTIVE}>Active</option>
            </select>
          </label>
        </div>

        <label>
          <span className="mb-1 block text-sm font-medium text-gray-700">Notes</span>
          <textarea
            {...register('notes', {
              maxLength: { value: 2000, message: 'Notes are too long' },
            })}
            rows={3}
            disabled={isSubmitting}
            className="w-full rounded-lg border border-gray-300 px-3 py-2 focus:border-transparent focus:ring-2 focus:ring-blue-500 disabled:cursor-not-allowed disabled:bg-gray-100"
            placeholder="Optional prescription notes"
          />
          {errors.notes && <p className="mt-1 text-sm text-red-600">{errors.notes.message}</p>}
        </label>
      </section>

      <section className="space-y-4">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h2 className="text-lg font-semibold text-gray-900">Medicines</h2>
            <p className="text-sm text-gray-500">
              Add at least one medicine. Medicine names are free text.
            </p>
          </div>
          <button
            type="button"
            onClick={addMedicine}
            disabled={isSubmitting}
            className="inline-flex w-full items-center justify-center gap-2 rounded-lg border border-blue-200 bg-blue-50 px-4 py-2 text-sm font-medium text-blue-700 transition-colors hover:bg-blue-100 disabled:cursor-not-allowed disabled:opacity-50 sm:w-auto"
          >
            <Plus className="h-4 w-4" />
            Add Medicine
          </button>
        </div>

        {fields.map((field, index) => (
          <MedicineRow
            key={field.id}
            index={index}
            canRemove={fields.length > 1 && !isSubmitting}
            register={register}
            errors={errors}
            onRemove={() => removeMedicine(index)}
          />
        ))}

        {errors.items?.root && <p className="text-sm text-red-600">{errors.items.root.message}</p>}
      </section>

      <div className="flex flex-col-reverse gap-3 rounded-lg border border-gray-200 bg-white p-4 shadow-sm sm:flex-row sm:items-center sm:justify-end">
        <button
          type="button"
          onClick={onCancel}
          disabled={isSubmitting}
          className="rounded-lg bg-gray-100 px-4 py-2 text-sm font-medium text-gray-700 transition-colors hover:bg-gray-200 disabled:cursor-not-allowed disabled:opacity-50"
        >
          Cancel
        </button>
        <button
          type="submit"
          onClick={() => setAction(PRESCRIPTION_STATUS.DRAFT)}
          disabled={!canSubmit}
          className="inline-flex items-center justify-center gap-2 rounded-lg border border-blue-200 bg-blue-50 px-4 py-2 text-sm font-medium text-blue-700 transition-colors hover:bg-blue-100 disabled:cursor-not-allowed disabled:opacity-50"
        >
          <Save className="h-4 w-4" />
          Save Draft
        </button>
        <button
          type="submit"
          onClick={() => setAction(PRESCRIPTION_STATUS.ACTIVE)}
          disabled={!canSubmit}
          className="inline-flex items-center justify-center gap-2 rounded-lg bg-blue-600 px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-50"
        >
          <Send className="h-4 w-4" />
          Issue Prescription
        </button>
      </div>
    </form>
  );
}
