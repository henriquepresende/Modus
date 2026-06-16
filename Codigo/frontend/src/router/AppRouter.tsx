import { createBrowserRouter, RouterProvider } from 'react-router-dom'

import { PrivateRoute }  from '../components/PrivateRoute/PrivateRoute'
import { App }           from '../App'

// Páginas públicas
import { LoginPage }     from '../pages/Auth/LoginPage'
import { ForgetPassword} from '../pages/Auth/ForgetPassword'
import { ResetPassword } from '../pages/Auth/ResetPassword'

// Páginas privadas
import { Projects }          from '../pages/Projects/Projects'
import { Profile }           from '../pages/Profile/Profile'
import { Clients }         from '../pages/Client/Clients'
import { RegisterClient }    from '../pages/Client/RegisterClient'
import { UpdateClient }      from '../pages/Client/UpdateClient'
import { Tasks }         from '../pages/Task/TasksPage'
import { Team }              from '../pages/Team/Team'
import { ClientBudgetsPage } from '../pages/Budgets/ClientBudgetsPage'
import { ProjectLogsPage }   from '../pages/Projects/ProjectLogsPage'
import { MailboxPage }       from '../pages/Mailbox/MailboxPage'
import { WriteEmailPage }    from '../pages/Mailbox/WriteEmailPage'
import { Homepage } from '../pages/Homepage/Homepage'
import { Home } from 'lucide-react'

const router = createBrowserRouter([

  { path: '/login',           element: <LoginPage /> },
  { path: '/forget-password', element: <ForgetPassword /> },
  { path: '/reset-password',  element: <ResetPassword /> },

  // ── Rotas privadas ───────────────────────────────────────
  {
    element: <PrivateRoute />,        // 1º: checa token
    children: [
      {
        element: <App />,             // 2º: monta Sidebar + Header
        children: [                   // 3º: página da rota atual

          { path: '/',                   element: <Homepage /> },
          { path: '/profile',            element: <Profile /> },
          { path: '/clients',            element: <Clients /> },
          { path: '/clients/register',   element: <RegisterClient /> },
          { path: '/clients/:id',        element: <UpdateClient /> },
          { path: '/projects',           element: <Projects /> },
          { path: '/projects/:id/tasks', element: <Tasks /> },
          { path: '/team',               element: <Team /> },
          { path: '/orcamentos',         element: <ClientBudgetsPage /> },
          { path: '/logs',               element: <ProjectLogsPage /> },
          { path: '/mailbox',            element: <MailboxPage /> },
          { path: '/mailbox/write',      element: <WriteEmailPage /> },

        ],
      },
    ],
  },

])

export function AppRouter() {
  return <RouterProvider router={router} />
}