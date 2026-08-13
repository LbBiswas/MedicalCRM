import { useMemo } from 'react';
import { usePermission } from '../../hooks/usePermission';
import { DocumentActionService } from './documentActionService';
import type { DocumentActionPermissionGuard } from './types';

export function useDocumentActionService(permission: string): DocumentActionService {
  const allowed = usePermission(permission);

  return useMemo(() => {
    const guard: DocumentActionPermissionGuard = {
      canExecute: (requiredPermission) => requiredPermission === permission && allowed,
    };

    return new DocumentActionService(guard);
  }, [allowed, permission]);
}
