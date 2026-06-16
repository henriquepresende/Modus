import { Outlet } from 'react-router-dom'
import { Sidebar } from './components/Sidebar/Sidebar'
import { Header } from './components/Header/Header'
import './App.css'

export function App() {
  return (
    <div className="app-container">
      <Sidebar />
      <main className="main-content">
        <Header />
        <div className='outlet-wrapper'>
          <Outlet />
        </div>
      </main>
    </div>
  )
}