import { useQuery } from '@tanstack/react-query';
import { getDoctor, getPatient } from '../../services/api';
import type { DoctorDto, PatientEnvelopeDto } from '../../types/api';

type ReferenceKind = 'patient' | 'doctor';

interface PrescriptionReferenceDisplayProps {
  readonly id: string;
  readonly kind: ReferenceKind;
}

const patientLabel = (patient?: PatientEnvelopeDto) => {
  if (!patient) return null;
  const dto = patient.patientDTO;
  const fullName = [dto.firstName, dto.lastName].filter(Boolean).join(' ').trim();
  return {
    title: fullName || dto.patientId || 'Patient',
    subtitle: dto.patientId || 'Patient ID unavailable',
  };
};

const doctorLabel = (doctor?: DoctorDto) => {
  if (!doctor) return null;
  const fullName =
    doctor.fullName || [doctor.firstName, doctor.lastName].filter(Boolean).join(' ').trim();
  return {
    title: fullName || doctor.doctorCode || 'Doctor',
    subtitle: doctor.doctorCode || 'Doctor code unavailable',
  };
};

export default function PrescriptionReferenceDisplay({
  id,
  kind,
}: PrescriptionReferenceDisplayProps) {
  if (kind === 'patient') {
    return <PatientReferenceDisplay id={id} />;
  }

  return <DoctorReferenceDisplay id={id} />;
}

function PatientReferenceDisplay({ id }: { readonly id: string }) {
  const query = useQuery({
    queryKey: ['prescriptions', 'reference-display', 'patient', id],
    queryFn: () => getPatient(id),
    enabled: Boolean(id),
    retry: false,
    staleTime: 5 * 60 * 1000,
  });

  const display = patientLabel(query.data);

  return (
    <div>
      <div className="text-sm font-medium text-gray-900">{display?.title || 'Patient'}</div>
      <div className="text-sm text-gray-500">
        {query.isLoading ? 'Loading...' : display?.subtitle || 'Patient lookup unavailable'}
      </div>
    </div>
  );
}

function DoctorReferenceDisplay({ id }: { readonly id: string }) {
  const query = useQuery({
    queryKey: ['prescriptions', 'reference-display', 'doctor', id],
    queryFn: () => getDoctor(id),
    enabled: Boolean(id),
    retry: false,
    staleTime: 5 * 60 * 1000,
  });

  const display = doctorLabel(query.data);

  return (
    <div>
      <div className="text-sm font-medium text-gray-900">{display?.title || 'Doctor'}</div>
      <div className="text-sm text-gray-500">
        {query.isLoading ? 'Loading...' : display?.subtitle || 'Doctor lookup unavailable'}
      </div>
    </div>
  );
}
