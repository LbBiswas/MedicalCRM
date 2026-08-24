import { useContext } from 'react';
import { DoctorWorkspaceContext } from './doctorWorkspaceContextValue';

export function useDoctorWorkspaceContext() {
  const value = useContext(DoctorWorkspaceContext);
  if (!value) throw new Error('Doctor workspace context is unavailable');
  return value;
}
