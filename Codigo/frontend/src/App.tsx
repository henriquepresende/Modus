import './App.css'
import { Sidebar } from './features/pages/Sidebar';
import { Header } from './features/pages/Header';
import { CustomerForm } from './features/pages/CustomerForm';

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