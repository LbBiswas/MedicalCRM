import ErrorOutlineIcon from '@mui/icons-material/ErrorOutline';
import { Box, Button, Stack, Typography } from '@mui/material';

interface ErrorScreenProps {
  readonly title?: string;
  readonly message?: string;
  readonly onRetry?: () => void;
}

export function ErrorScreen({
  title = 'Something went wrong',
  message,
  onRetry,
}: ErrorScreenProps) {
  return (
    <Box sx={{ display: 'grid', minHeight: '100vh', p: 3, placeItems: 'center' }}>
      <Stack alignItems="center" spacing={2} sx={{ maxWidth: 520, textAlign: 'center' }}>
        <ErrorOutlineIcon color="error" fontSize="large" />
        <Typography component="h1" variant="h4">
          {title}
        </Typography>
        {message ? (
          <Typography color="text.secondary" variant="body1">
            {message}
          </Typography>
        ) : null}
        {onRetry ? (
          <Button onClick={onRetry} variant="contained">
            Retry
          </Button>
        ) : null}
      </Stack>
    </Box>
  );
}
