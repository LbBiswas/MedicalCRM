import LockIcon from '@mui/icons-material/Lock';
import { Stack, Typography } from '@mui/material';

export function PermissionDenied() {
  return (
    <Stack alignItems="center" spacing={1.5} sx={{ py: 6, textAlign: 'center' }}>
      <LockIcon color="warning" fontSize="large" />
      <Typography component="h1" variant="h5">
        Permission Denied
      </Typography>
      <Typography color="text.secondary" variant="body2">
        You do not have access to this area.
      </Typography>
    </Stack>
  );
}
