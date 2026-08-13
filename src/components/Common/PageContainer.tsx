import { Box } from '@mui/material';
import type { ReactNode } from 'react';

interface PageContainerProps {
  readonly children: ReactNode;
}

export function PageContainer({ children }: PageContainerProps) {
  return <Box sx={{ display: 'flex', flexDirection: 'column', gap: 3 }}>{children}</Box>;
}
