import React from 'react';
import { BrowserRouter, Routes, Route, Navigate, useLocation } from 'react-router-dom';
import { ThemeProvider, createTheme, CssBaseline } from '@mui/material';
import { viVN } from '@mui/material/locale';

import { AuthProvider } from './contexts/AuthContext';
import useAuth from './hooks/useAuth';
import LoadingSpinner from './components/common/LoadingSpinner';
import MainLayout from './components/layout/MainLayout';

// Pages
import LoginPage from './pages/auth/LoginPage';
import RegisterPage from './pages/auth/RegisterPage';
import ForgotPasswordPage from './pages/auth/ForgotPasswordPage';
import PatentListPage from './pages/patents/PatentListPage';
import PatentDetailPage from './pages/patents/PatentDetailPage';
import PatentFormPage from './pages/patents/PatentFormPage';
import UserManagementPage from './pages/admin/UserManagementPage';
import CategoryPage from './pages/admin/CategoryPage';

// MUI Vietnamese theme
const theme = createTheme(
  {
    palette: {
      primary: { main: '#1565c0' },
      secondary: { main: '#e65100' },
    },
    typography: {
      fontFamily: '"Roboto", "Helvetica", "Arial", sans-serif',
    },
    components: {
      MuiButton: {
        defaultProps: { disableElevation: true },
        styleOverrides: {
          root: { textTransform: 'none', borderRadius: 8 },
        },
      },
      MuiPaper: {
        styleOverrides: { root: { borderRadius: 12 } },
      },
      MuiTableCell: {
        styleOverrides: {
          head: { fontWeight: 600 },
        },
      },
    },
  },
  viVN
);

// Protected route — requires authentication
const RequireAuth = ({ children, roles }) => {
  const { user, loading } = useAuth();
  const location = useLocation();

  if (loading) return <LoadingSpinner fullscreen />;
  if (!user) return <Navigate to="/login" state={{ from: location }} replace />;
  if (roles && !roles.includes(user.role)) return <Navigate to="/patents" replace />;
  return children;
};

// Redirect logged-in users away from auth pages
const GuestOnly = ({ children }) => {
  const { user, loading } = useAuth();
  if (loading) return <LoadingSpinner fullscreen />;
  if (user) return <Navigate to="/patents" replace />;
  return children;
};

const AppRoutes = () => (
  <Routes>
    {/* Guest routes */}
    <Route path="/login" element={<GuestOnly><LoginPage /></GuestOnly>} />
    <Route path="/register" element={<GuestOnly><RegisterPage /></GuestOnly>} />
    <Route path="/forgot-password" element={<ForgotPasswordPage />} />

    {/* Protected routes */}
    <Route element={<RequireAuth><MainLayout /></RequireAuth>}>
      <Route path="/" element={<Navigate to="/patents" replace />} />

      {/* Patents — accessible by all roles */}
      <Route path="/patents" element={<PatentListPage />} />
      <Route path="/patents/:id" element={<PatentDetailPage />} />

      {/* Patents CRUD — staff and admin */}
      <Route
        path="/patents/new"
        element={
          <RequireAuth roles={['admin', 'staff']}>
            <PatentFormPage />
          </RequireAuth>
        }
      />
      <Route
        path="/patents/:id/edit"
        element={
          <RequireAuth roles={['admin', 'staff']}>
            <PatentFormPage />
          </RequireAuth>
        }
      />

      {/* Admin-only */}
      <Route
        path="/admin/users"
        element={
          <RequireAuth roles={['admin']}>
            <UserManagementPage />
          </RequireAuth>
        }
      />
      <Route
        path="/admin/categories"
        element={
          <RequireAuth roles={['admin']}>
            <CategoryPage />
          </RequireAuth>
        }
      />
    </Route>

    {/* Fallback */}
    <Route path="*" element={<Navigate to="/" replace />} />
  </Routes>
);

const App = () => (
  <ThemeProvider theme={theme}>
    <CssBaseline />
    <BrowserRouter>
      <AuthProvider>
        <AppRoutes />
      </AuthProvider>
    </BrowserRouter>
  </ThemeProvider>
);

export default App;
