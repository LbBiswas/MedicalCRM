import type { ReactNode } from 'react';
import { useAuth } from '../../../context/useAuth';
import { hasRole } from '../../../utils/permissions';
import { RouteLoader } from '../../../components/shared';
import { useDoctorWorkspaceMe } from '../hooks/useDoctorWorkspaceMe';
import { DoctorWorkspaceState } from '../components/DoctorWorkspaceState';
import { getDoctorWorkspaceErrorMessage } from '../utils';
import { DoctorWorkspaceContext } from './doctorWorkspaceContextValue';

export function DoctorWorkspaceProvider({ children }: { readonly children: ReactNode }) {
  const { isAuthenticated, user } = useAuth();
  const isDoctor = hasRole(user, 'DOCTOR');
  const doctorQuery = useDoctorWorkspaceMe(isAuthenticated && isDoctor);

  if (!isAuthenticated) {
    return (
      <DoctorWorkspaceState
        title="Authentication required"
        message="Please sign in before opening the Doctor Workspace."
        actionLabel="Go to login"
        actionTo="/login"
      />
    );
  }

  if (!isDoctor) {
    return (
      <DoctorWorkspaceState
        title="Doctor workspace unavailable"
        message="Your account is not assigned to the Doctor role for the active hospital."
      />
    );
  }

  if (doctorQuery.isLoading || doctorQuery.isFetching) {
    return <RouteLoader label="Resolving doctor workspace..." />;
  }

  if (doctorQuery.isError || !doctorQuery.data) {
    return (
      <DoctorWorkspaceState
        title="Unable to open Doctor Workspace"
        message={getDoctorWorkspaceErrorMessage(
          doctorQuery.error,
          'Doctor identity could not be resolved for the active hospital.'
        )}
        actionLabel="Retry"
        onAction={() => void doctorQuery.refetch()}
      />
    );
  }

  return (
    <DoctorWorkspaceContext.Provider value={{ identity: doctorQuery.data }}>
      {children}
    </DoctorWorkspaceContext.Provider>
  );
}
