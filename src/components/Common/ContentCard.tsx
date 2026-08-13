import { Paper } from '@mui/material';
import type { ReactNode } from 'react';

interface ContentCardProps {
  readonly children: ReactNode;
}

export function ContentCard({ children }: ContentCardProps) {
  return (
    <Paper elevation={0} sx={{ border: 1, borderColor: 'divider', borderRadius: 1, p: 3 }}>
      {children}
    </Paper>
  );
}
