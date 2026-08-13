import { Box, CircularProgress, Stack, Typography } from '@mui/material';

interface LoadingScreenProps {
  readonly label?: string;
}

export function LoadingScreen({ label = 'Loading...' }: LoadingScreenProps) {
  return (
    <Box sx={{ display: 'grid', minHeight: '100vh', placeItems: 'center' }}>
      <Stack alignItems="center" spacing={2}>
        <CircularProgress aria-label={label} />
        <Typography color="text.secondary" variant="body2">
          {label}
        </Typography>
      </Stack>
    </Box>
  );
}
