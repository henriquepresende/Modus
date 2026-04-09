import './App.css'
import { Sidebar } from './features/auth/pages/Sidebar';
import { Header } from './features/auth/pages/Header';
import { CustomerForm } from './features/auth/pages/CustomerForm';

function App() {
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