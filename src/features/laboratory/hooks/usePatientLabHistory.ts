import { useQuery } from '@tanstack/react-query';
import { patientLabHistoryApi } from '../api';
import { laboratoryQueryKeys } from '../queryKeys';
import type { PatientLabHistoryQueryDto } from '../types';

export const usePatientLabHistory = (
  patientId: string,
  filters: PatientLabHistoryQueryDto,
  enabled = true
) =>
  useQuery({
    queryKey: laboratoryQueryKeys.history.patient(patientId, filters),
    queryFn: () => patientLabHistoryApi.getByPatientId(patientId, filters),
    enabled: enabled && Boolean(patientId),
  });
