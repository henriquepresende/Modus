import { Navigate } from 'react-router-dom'
import { useAuth }  from '../../context/AuthContext'
import { TasksArchitectPage } from './TasksArchitectPage'
import { TasksClientPage }   from './TasksClientPage'

export function Tasks() {
  const { highestRole } = useAuth()

  if (highestRole === 'admin')     return <TasksArchitectPage />
  if (highestRole === 'arquiteto') return <TasksArchitectPage />
  if (highestRole === 'cliente')   return <TasksClientPage />

  // Não tem nenhuma role reconhecida
  return <Navigate to="/login" replace />
}