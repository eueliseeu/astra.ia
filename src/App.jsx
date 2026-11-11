import { Navigate, Route, Routes } from 'react-router-dom'
import { ROUTES } from '@/config/routes'
import GuestRoute from '@/features/auth/components/GuestRoute'
import ProtectedRoute from '@/features/auth/components/ProtectedRoute'
import LoginPage from '@/features/auth/pages/LoginPage'
import GlobalPage from '@/features/chat/pages/GlobalPage'
import PersonalizationPage from '@/features/chat/pages/PersonalizationPage'
import DashboardPage from '@/features/dashboard/pages/DashboardPage'

export default function App() {
  return (
    <Routes>
      <Route
        path={ROUTES.HOME}
        element={
          <GuestRoute>
            <LoginPage />
          </GuestRoute>
        }
      />
      <Route
        path={ROUTES.LOGIN}
        element={
          <GuestRoute>
            <LoginPage />
          </GuestRoute>
        }
      />
      <Route
        path={ROUTES.DASHBOARD}
        element={
          <ProtectedRoute>
            <DashboardPage />
          </ProtectedRoute>
        }
      />
      <Route
        path={ROUTES.PERSONALIZATION}
        element={
          <ProtectedRoute>
            <PersonalizationPage />
          </ProtectedRoute>
        }
      />
      <Route
        path={ROUTES.GLOBAL}
        element={
          <ProtectedRoute>
            <GlobalPage />
          </ProtectedRoute>
        }
      />
      <Route path="*" element={<Navigate to={ROUTES.HOME} replace />} />
    </Routes>
  )
}
