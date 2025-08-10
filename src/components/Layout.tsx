import React from 'react';
import { Box, AppBar, Toolbar, Typography, Button, Container } from '@mui/material';
import { useNavigate, useLocation } from 'react-router-dom';
import { Build as BuildIcon, Preview as PreviewIcon, List as ListIcon } from '@mui/icons-material';

interface LayoutProps {
  children: React.ReactNode;
}

export const Layout: React.FC<LayoutProps> = ({ children }) => {
  const navigate = useNavigate();
  const location = useLocation();

  const navItems = [
    { path: '/create', label: 'Create', icon: <BuildIcon /> },
    { path: '/preview', label: 'Preview', icon: <PreviewIcon /> },
    { path: '/myforms', label: 'My Forms', icon: <ListIcon /> },
  ];

  return (
    <Box sx={{ minHeight: '100vh', bgcolor: 'grey.50' }}>
      <AppBar position="static" elevation={0} sx={{ bgcolor: 'white', color: 'text.primary' }}>
        <Container maxWidth="lg">
          <Toolbar sx={{ px: { xs: 0 } }}>
            <Typography
              variant="h5"
              component="div"
              sx={{ flexGrow: 1, fontWeight: 'bold', color: 'primary.main' }}
            >
              Dynamic Form Builder
            </Typography>

            <Box sx={{ display: 'flex', gap: 1 }}>
              {navItems.map((item) => (
                <Button
                  key={item.path}
                  variant={location.pathname === item.path ? 'contained' : 'text'}
                  startIcon={item.icon}
                  onClick={() => navigate(item.path)}
                  sx={{
                    minWidth: { xs: 'auto', sm: 120 },
                    gap: 2,
                    '& .MuiButton-startIcon': {
                      mx: { xs: 0, sm: -0.5 }
                    }
                  }}
                >
                  <Box component="span" sx={{ display: { xs: 'none', sm: 'inline' } }}>
                    {item.label}
                  </Box>
                </Button>
              ))}
            </Box>
          </Toolbar>
        </Container>
      </AppBar>

      <Box component="main" sx={{ minHeight: 'calc(100vh - 64px)' }}>
        {children}
      </Box>
    </Box>
  );
};