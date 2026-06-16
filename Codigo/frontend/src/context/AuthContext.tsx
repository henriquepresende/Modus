import {
  createContext,
  useContext,
  useEffect,
  useState,
  type ReactNode
} from 'react'
import { useNavigate } from 'react-router-dom'
import axiosIns from '../services/axios'

// ── Tipos espelhando o retorno do backend ─────────────────────

interface AuthRole {
  id: number
  name: string
}

interface AuthUser {
  id: number
  name: string
  email: string
  foto_path: string | null
  status: boolean
  roles: AuthRole[]
}

interface AuthContextValue {
  user: AuthUser | null
  // Helpers de role — evitam fazer .find() espalhado pelo código
  isAdmin: boolean
  isArquiteto: boolean
  isCliente: boolean
  // Hierarquia: admin > arquiteto > cliente
  // Útil para decidir qual view renderizar quando o usuário tem múltiplas roles
  highestRole: 'admin' | 'arquiteto' | 'cliente' | null
}

// ── Contexto ──────────────────────────────────────────────────

const AuthContext = createContext<AuthContextValue | null>(null)

// ── IDs de role conforme o seu banco ─────────────────────────
// admin = 1 | arquiteto = 2 | cliente = 3
const ROLE_ID = {
  admin: 1,
  arquiteto: 2,
  cliente: 3,
} as const

function hasRole(roles: AuthRole[], roleId: number): boolean {
  return roles.some(r => r.id === roleId)
}

function getHighestRole(roles: AuthRole[]): 'admin' | 'arquiteto' | 'cliente' | null {
  if (hasRole(roles, ROLE_ID.admin)) return 'admin'
  if (hasRole(roles, ROLE_ID.arquiteto)) return 'arquiteto'
  if (hasRole(roles, ROLE_ID.cliente)) return 'cliente'
  return null
}

// ── Provider ──────────────────────────────────────────────────

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<AuthUser | null>(null)
  const [loading, setLoading] = useState(true)
  const navigate = useNavigate()



  useEffect(() => {
    const token = localStorage.getItem('token')

    // Se NÃO existe token, nem tenta ir no servidor
    if (!token) {
      navigate('/login', { replace: true })
      setLoading(false)
      return
    }

    axiosIns
      .get('/auth/me')
      .then(res => {
        // O backend retorna { user: { ... } }
        setUser(res.data.user)
      })
      .catch(() => {
        localStorage.removeItem('token')
        navigate('/login', { replace: true })
      })
      .finally(() => setLoading(false))
  }, [])

  if (loading) {
    return <div className="auth-loading">Carregando...</div>
  }

  const roles = user?.roles ?? []
  const isAdmin = hasRole(roles, ROLE_ID.admin)
  const isArquiteto = hasRole(roles, ROLE_ID.arquiteto)
  const isCliente = hasRole(roles, ROLE_ID.cliente)
  const highestRole = getHighestRole(roles)

  return (
    <AuthContext.Provider value={{
      user,
      isAdmin,
      isArquiteto,
      isCliente,
      highestRole,
    }}>
      {children}
    </AuthContext.Provider>
  )
}

// ── Hook de consumo ───────────────────────────────────────────

export function useAuth() {
  const ctx = useContext(AuthContext)
  if (!ctx) throw new Error('useAuth deve ser usado dentro de AuthProvider')
  return ctx
}