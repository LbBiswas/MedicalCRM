import { createContext, useMemo, type ReactNode } from 'react';

export interface SessionContextValue {
  readonly correlationId?: string;
  readonly requestId?: string;
}

export const SessionContext = createContext<SessionContextValue | undefined>(undefined);

export function SessionProvider({ children }: { readonly children: ReactNode }) {
  const value = useMemo<SessionContextValue>(() => ({}), []);

  return <SessionContext.Provider value={value}>{children}</SessionContext.Provider>;
}
