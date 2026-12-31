import { ReactNode } from 'react'
import { Navigate, useLocation } from 'react-router-dom'
import { useAuth } from '@/features/auth/hooks/useAuthSupabase'

interface ProtectedRouteProps {
  children: ReactNode
  requireAdmin?: boolean
  requireLogin?: boolean
}

const ProtectedRoute = ({ children, requireAdmin = false, requireLogin = false }: ProtectedRouteProps) => {
  const { user, isAuthenticated, isLoading } = useAuth()
  const location = useLocation()

  if (requireAdmin) {
    if (!isAuthenticated || user?.role !== 'admin') {
      return <Navigate to="/login" state={{ from: location }} replace />
    }
  }

  if (requireLogin && !isAuthenticated) {
    // Wait for the saved session before deciding the visitor is logged out
    if (isLoading) return <div className="min-h-[60vh]" />
    return <Navigate to="/login" state={{ from: location }} replace />
  }

  return <>{children}</>
}

export default ProtectedRoute
