import InboxIcon from '@mui/icons-material/Inbox';
import { Stack, Typography } from '@mui/material';

interface EmptyStateProps {
  readonly title?: string;
  readonly message?: string;
}

export function EmptyState({ title = 'No data available', message }: EmptyStateProps) {
  return (
    <Stack alignItems="center" spacing={1.5} sx={{ py: 6, textAlign: 'center' }}>
      <InboxIcon color="disabled" fontSize="large" />
      <Typography component="h2" variant="h6">
        {title}
      </Typography>
      {message ? (
        <Typography color="text.secondary" variant="body2">
          {message}
        </Typography>
      ) : null}
    </Stack>
  );
}
