import './index.css'
import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { createBrowserRouter, RouterProvider } from 'react-router-dom';
import { ForgetPassword } from './features/auth/pages/ForgetPassword';
import { LoginPage } from './features/auth/pages/LoginPage';
import { Customers } from './features/auth/pages/Customers';
import { RegisterClient } from './features/auth/pages/RegisterClient';
import { UpdateClient } from './features/auth/pages/UpdateClient';
import { ResetPassword } from './features/auth/pages/ResetPassword';
import { Profile } from './features/auth/pages/Profile';
import { Tasks } from './features/auth/pages/TasksPage'; //tasks em desenvolvimento
import { Projects } from './features/auth/pages/projects';
import { Team } from './features/auth/pages/team/Team';
import { ClientBudgetsPage } from './features/budgets/pages/ClientBudgetsPage';
import { BudgetLogsPage } from './features/budgets/pages/BudgetLogsPage';
import { MailboxPage, WriteEmailPage } from './features/mailbox';
import PrivateRoute from './features/services/PrivateRoute'
import App from './App';

//gambiarra para tornar as rotas privadas
//criar um token invalido permite o acesso
const router = createBrowserRouter([
  {
    path: "/login",
    element: <LoginPage />
  },
  {
    path: "/forget-password",
    element: <ForgetPassword />
  },
  {
    path: "/reset-password",
    element: <ResetPassword />
  },
  {
    element: <PrivateRoute />,
    children: [
      {
        path: "/",
        element: <App />,
      },
      {
        path: "/profile",
        element: <Profile />
      },
      {
        path: '/clients',
        element: <Customers />,
      },
      {
        path: '/clients/register',
        element: <RegisterClient />
      },
      {
        path: '/clients/:id',
        element: <UpdateClient />
      },
      {
        path: '/projects/:id/tasks',
        element: <Tasks />
      },
      {
        path: '/projects',
        element: <Projects />
      },
      {
        path: '/team',
        element: <Team />
      },
      {
        path: '/orcamentos',
        element: <ClientBudgetsPage />
      },
      {
        path: '/orcamentos/logs/:budgetId',
        element: <BudgetLogsPage />
      },
      {
        path: '/mailbox',
        element: <MailboxPage />
      },
      {
        path: '/mailbox/write',
        element: <WriteEmailPage />
      },
    ]
  }
])

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <RouterProvider router={router} />
  </StrictMode>
)

