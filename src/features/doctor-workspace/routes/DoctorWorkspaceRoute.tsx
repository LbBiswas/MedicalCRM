import { Outlet } from 'react-router-dom';
import { DoctorWorkspaceProvider } from '../context/DoctorWorkspaceContext';

export function DoctorWorkspaceRoute() {
  return (
    <DoctorWorkspaceProvider>
      <Outlet />
    </DoctorWorkspaceProvider>
  );
}

