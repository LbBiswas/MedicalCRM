import MenuIcon from '@mui/icons-material/Menu';
import {
  AppBar,
  Box,
  Container,
  Divider,
  Drawer,
  IconButton,
  List,
  ListItemButton,
  ListItemText,
  Toolbar,
  Typography,
} from '@mui/material';
import { NavLink, Outlet } from 'react-router-dom';
import { ROUTES } from '@/constants/routes';
import { appConfig } from '@/config';

const drawerWidth = 272;

const navigationItems = [
  { label: 'Dashboard', to: ROUTES.dashboard },
  { label: 'Billing', to: ROUTES.billing },
  { label: 'Patients', to: ROUTES.patients },
  { label: 'Payments', to: ROUTES.payments },
  { label: 'Allocations', to: ROUTES.allocations },
  { label: 'Receipts', to: ROUTES.receipts },
  { label: 'Refunds', to: ROUTES.refunds },
  { label: 'Ledger', to: ROUTES.ledger },
] as const;

export function AppShell() {
  return (
    <Box sx={{ display: 'flex', minHeight: '100vh', bgcolor: 'background.default' }}>
      <AppBar
        color="inherit"
        elevation={0}
        position="fixed"
        sx={{
          borderBottom: 1,
          borderColor: 'divider',
          zIndex: (muiTheme) => muiTheme.zIndex.drawer + 1,
        }}
      >
        <Toolbar>
          <IconButton aria-label="Open navigation" edge="start" sx={{ mr: 2 }}>
            <MenuIcon />
          </IconButton>
          <Typography component="div" variant="h6" sx={{ fontWeight: 700 }}>
            {appConfig.name}
          </Typography>
          <Box sx={{ flexGrow: 1 }} />
          <Typography color="text.secondary" variant="body2">
            Header Placeholder
          </Typography>
        </Toolbar>
      </AppBar>

      <Drawer
        open
        variant="permanent"
        sx={{
          display: { xs: 'none', md: 'block' },
          width: drawerWidth,
          '& .MuiDrawer-paper': {
            bgcolor: 'background.paper',
            borderRightColor: 'divider',
            boxSizing: 'border-box',
            pt: 8,
            width: drawerWidth,
          },
        }}
      >
        <Box sx={{ px: 2, py: 2 }}>
          <Typography color="text.secondary" variant="overline">
            Sidebar Placeholder
          </Typography>
        </Box>
        <Divider />
        <List sx={{ p: 1 }}>
          {navigationItems.map((item) => (
            <ListItemButton
              key={item.to}
              component={NavLink}
              to={item.to}
              sx={{
                borderRadius: 1,
                mb: 0.5,
                '&.active': {
                  bgcolor: 'primary.main',
                  color: 'primary.contrastText',
                },
              }}
            >
              <ListItemText primary={item.label} />
            </ListItemButton>
          ))}
        </List>
      </Drawer>

      <Box
        component="main"
        sx={{ display: 'flex', flex: 1, flexDirection: 'column', minWidth: 0, pt: 8 }}
      >
        <Container maxWidth="xl" sx={{ flex: 1, py: 4 }}>
          <Outlet />
        </Container>
        <Box
          component="footer"
          sx={{
            borderTop: 1,
            borderColor: 'divider',
            color: 'text.secondary',
            px: 3,
            py: 2,
            textAlign: 'center',
          }}
        >
          <Typography variant="body2">Footer Placeholder</Typography>
        </Box>
      </Box>
    </Box>
  );
}
