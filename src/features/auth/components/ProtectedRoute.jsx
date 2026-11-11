import { Navigate, useLocation } from 'react-router-dom'
import { ROUTES } from '@/config/routes'
import Spinner from '@/shared/components/ui/Spinner'
import { useAuth } from '../context/AuthContext'

export default function ProtectedRoute({ children }) {
  const { isAuthenticated, isLoading } = useAuth()
  const location = useLocation()

  if (isLoading) {
    return (
      <div className="flex min-h-dvh items-center justify-center bg-astro-bg">
        <Spinner className="size-8 text-astro-accent" />
      </div>
    )
  }

  if (!isAuthenticated) {
    return <Navigate to={ROUTES.LOGIN} replace state={{ from: location }} />
  }

  return children
}
