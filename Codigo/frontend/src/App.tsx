import './App.css'
import { Sidebar } from './components/Sidebar';
import { Header } from './components/Header';
import { CustomerForm } from './components/CustomerForm';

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