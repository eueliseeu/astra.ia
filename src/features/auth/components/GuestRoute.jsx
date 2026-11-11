import { Navigate } from 'react-router-dom'
import { ROUTES } from '@/config/routes'
import Spinner from '@/shared/components/ui/Spinner'
import { useAuth } from '../context/AuthContext'

export default function GuestRoute({ children }) {
  const { isAuthenticated, isLoading } = useAuth()

  if (isLoading) {
    return (
      <div className="flex min-h-dvh items-center justify-center bg-astro-bg">
        <Spinner className="size-8 text-astro-accent" />
      </div>
    )
  }

  if (isAuthenticated) {
    return <Navigate to={ROUTES.DASHBOARD} replace />
  }

  return children
}
