import './App.css';
import { useState } from 'react';
import { CustomerList } from './features/auth/pages/CustomerList';
import { LoginPage } from './features/auth/pages/LoginPage';

function App() {
  const [isLoggedIn, setIsLoggedIn] = useState(true); // false para ver login

  if (!isLoggedIn) {
    return <LoginPage />;
  }

  return <CustomerList />;
}

export default App;