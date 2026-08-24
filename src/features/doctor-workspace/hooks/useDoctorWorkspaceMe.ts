import { useEffect, useState } from 'react';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { doctorWorkspaceApi } from '../api/doctorWorkspaceApi';
import { doctorWorkspaceQueryKeys } from '../queryKeys';
import { addHospitalChangeListener } from '../../../utils/hospitalManager';

export function useDoctorWorkspaceMe(enabled = true) {
  const queryClient = useQueryClient();
  const [hospitalRevision, setHospitalRevision] = useState(0);

  useEffect(() => {
    return addHospitalChangeListener(() => {
      setHospitalRevision((current) => current + 1);
      void queryClient.invalidateQueries({ queryKey: doctorWorkspaceQueryKeys.root });
    });
  }, [queryClient]);

  return useQuery({
    queryKey: [...doctorWorkspaceQueryKeys.me(), hospitalRevision],
    queryFn: doctorWorkspaceApi.getMe,
    enabled,
    retry: false,
  });
}

