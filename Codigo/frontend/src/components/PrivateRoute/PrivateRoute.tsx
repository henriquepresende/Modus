import { Navigate, Outlet } from 'react-router-dom'
import { AuthProvider } from '../../context/AuthContext'

export function PrivateRoute() {
  const token = localStorage.getItem('token')

  // Sem token → manda para login, para tudo aqui
  if (!token) {
    return <Navigate to="/login" replace />
  }

  // Com token → monta o AuthProvider e deixa o router
  // continuar para o próximo nível (App → página)
  return (
    <AuthProvider>
      <Outlet />
    </AuthProvider>
  )
}