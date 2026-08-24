import { createContext } from 'react';
import type { DoctorWorkspaceIdentity } from '../types';

export interface DoctorWorkspaceContextValue {
  readonly identity: DoctorWorkspaceIdentity;
}

export const DoctorWorkspaceContext = createContext<DoctorWorkspaceContextValue | null>(null);

