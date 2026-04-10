import './App.css'
import { useState } from 'react';
import { Sidebar } from './features/auth/pages/Sidebar';
import { Header } from './features/auth/pages/Header';
import { CustomerForm } from './features/auth/pages/CustomerForm';
import { LoginPage } from './features/auth/pages/LoginPage'

function App() {
  const [isLoggedIn, setIsLoggedIn] = useState(true); // Para ver a tela de login basta substituir o true por false

  if (!isLoggedIn) {
    return <LoginPage />
  }
  return (
    <div className="app-container">
      <Sidebar />
      <div className='main-content'>
        <Header />
        <CustomerForm />
      </div>
    </div>
  )
}
export default App