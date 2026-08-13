import { Box } from '@mui/material';
import { Outlet } from 'react-router-dom';

export function AuthLayout() {
  return (
    <Box sx={{ display: 'grid', minHeight: '100vh', placeItems: 'center' }}>
      <Outlet />
    </Box>
  );
}
