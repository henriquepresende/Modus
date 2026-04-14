import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { createBrowserRouter, RouterProvider} from 'react-router-dom';
import { ForgetPassword } from './features/auth/pages/ForgetPassword';
import { LoginPage } from './features/auth/pages/LoginPage';
import { Customers } from './features/auth/pages/Customers';
import { RegisterClient } from './features/auth/pages/RegisterClient';
import { ResetPassword } from './features/auth/pages/ResetPassword';
import App from './App';
import './index.css'

const router = createBrowserRouter([
  {
    path: "/",
    element : <App />
  },
  {
    path: "/forget-password",
    element : <ForgetPassword />
  },
  {
    path: "/reset-password",
    element : <ResetPassword />
  },
  {
    path: "/login",
    element: <LoginPage />
  },
  {
    path: '/read-clients',
    element: <Customers />,
  },
  {
    path: '/register-clients',
    element: <RegisterClient />
  }
])

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <RouterProvider router={router}/>
  </StrictMode>
)