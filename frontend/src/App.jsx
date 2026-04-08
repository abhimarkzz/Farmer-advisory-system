import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';
import { AuthProvider } from './context/AuthContext';
import { NotificationProvider } from './context/NotificationContext';
import ProtectedRoute from './components/layout/ProtectedRoute';
import NotificationToastListener from './components/notifications/NotificationToast';

// Auth
import LoginPage from './pages/auth/LoginPage';
import RegisterPage from './pages/auth/RegisterPage';

// Farmer / shared
import DashboardPage from './pages/farmer/DashboardPage';
import AdvisoriesPage from './pages/farmer/AdvisoriesPage';
import AdvisoryDetailPage from './pages/farmer/AdvisoryDetailPage';
import CreateAdvisoryPage from './pages/farmer/CreateAdvisoryPage';
import MyCropsPage from './pages/farmer/MyCropsPage';
import CropCataloguePage from './pages/farmer/CropCataloguePage';
import MarketPricesPage from './pages/farmer/MarketPricesPage';
import WeatherPage from './pages/farmer/WeatherPage';

// Admin
import AdminUsersPage from './pages/admin/AdminUsersPage';

export default function App() {
  return (
    <AuthProvider>
      <NotificationProvider>
        <BrowserRouter>
          <Toaster
            position="top-right"
            toastOptions={{
              style: {
                fontFamily: 'DM Sans, sans-serif',
                fontSize: '14px',
                borderRadius: '12px',
                border: '1px solid #e4d4b0',
              },
              success: { iconTheme: { primary: '#276b33', secondary: '#fff' } },
              error: { iconTheme: { primary: '#dc2626', secondary: '#fff' } },
            }}
          />
          <NotificationToastListener />

          <Routes>
            <Route path="/login" element={<LoginPage />} />
            <Route path="/register" element={<RegisterPage />} />
            <Route path="/" element={<Navigate to="/dashboard" replace />} />

            <Route element={<ProtectedRoute />}>
              <Route path="/dashboard" element={<DashboardPage />} />
              <Route path="/advisories" element={<AdvisoriesPage />} />
              <Route path="/advisories/:id" element={<AdvisoryDetailPage />} />
              <Route path="/market-prices" element={<MarketPricesPage />} />
              <Route path="/weather" element={<WeatherPage />} />
              <Route path="/crops" element={<CropCataloguePage />} />
            </Route>

            <Route element={<ProtectedRoute allowedRoles={['FARMER']} />}>
              <Route path="/my-crops" element={<MyCropsPage />} />
            </Route>

            <Route element={<ProtectedRoute allowedRoles={['EXPERT', 'ADMIN']} />}>
              <Route path="/advisories/new" element={<CreateAdvisoryPage />} />
            </Route>

            <Route element={<ProtectedRoute allowedRoles={['ADMIN']} />}>
              <Route path="/admin/users" element={<AdminUsersPage />} />
            </Route>

            <Route path="*" element={<Navigate to="/dashboard" replace />} />
          </Routes>
        </BrowserRouter>
      </NotificationProvider>
    </AuthProvider>
  );
}
